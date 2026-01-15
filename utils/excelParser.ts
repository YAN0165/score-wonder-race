import * as XLSX from 'xlsx';
import { Student } from '../types';

export const parseExcelFile = (file: File): Promise<Student[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][];

        if (!jsonData || jsonData.length === 0) {
          throw new Error("文件内容为空");
        }

        const students: Student[] = [];
        let nameIndex = -1;
        let startRow = 0;
        let subjectIndices: { index: number, name: string }[] = [];

        // Keywords that indicate a column is NOT a score subject
        const IGNORED_HEADERS = [
            // IDs & Numbers
            'id', 'no', 'code', 'num', 
            '序号', '编号', '学号', '考号', '证号',
            // Class & School Info
            'class', 'grade', 'group', 'school', 'room',
            '班级', '年级', '组别', '学校', '校区', '考场', '座位',
            // Personal Info
            'gender', 'sex', 'age', 'birth', 'card', 'identity',
            '性别', '男', '女', '年龄', '生日', '身份证', '籍贯',
            // Contact
            'phone', 'mobile', 'tel', 'email', 'address',
            '电话', '手机', '邮箱', '地址', '住址',
            // Meta
            'rank', 'date', 'time', 'remark', 'comment',
            '排名', '名次', '日期', '时间', '备注'
        ];

        // Keywords indicating a Total score (we generally want to exclude this to calculate it ourselves)
        const TOTAL_HEADERS = ['score', 'total', 'sum', '总分', '总成绩', '得分', 'grade_total'];

        // 1. Scan for Header Row
        for (let r = 0; r < Math.min(10, jsonData.length); r++) {
          const row = jsonData[r];
          if (!row) continue;

          let tempNameIndex = -1;
          let possibleSubjects: { index: number, name: string, isTotal: boolean }[] = [];

          for (let c = 0; c < row.length; c++) {
            const cell = String(row[c]).trim();
            const lowerCell = cell.toLowerCase();

            // Detect Name Column
            if (['name', '姓名', '名字', '学生姓名', 'student', 'studentname'].some(k => lowerCell.includes(k))) {
              tempNameIndex = c;
              continue; // Skip this column for subjects
            } 
            
            // Check if this column should be ignored
            const isIgnored = IGNORED_HEADERS.some(k => lowerCell.includes(k) || lowerCell === k);
            
            if (cell && !isIgnored) {
                // Determine if it looks like a "Total" column
                const isTotal = TOTAL_HEADERS.some(k => lowerCell === k || lowerCell === k + 's');
                possibleSubjects.push({ index: c, name: cell, isTotal: isTotal });
            }
          }

          if (tempNameIndex !== -1 && possibleSubjects.length > 0) {
            nameIndex = tempNameIndex;
            
            // Filter logic:
            // 1. Try to use only non-total subjects (e.g., Math, English)
            const nonTotalSubjects = possibleSubjects.filter(s => !s.isTotal);
            
            if (nonTotalSubjects.length > 0) {
                subjectIndices = nonTotalSubjects;
            } else {
                // 2. Fallback: If only "Total" exists (or columns identified as total), use them.
                subjectIndices = possibleSubjects;
            }
            
            startRow = r + 1;
            break;
          }
        }

        // Fallback if no header found: Assume Col 0 is Name, Col 1 is Score
        if (nameIndex === -1) {
            // Very basic heuristic for headless files
            nameIndex = 0;
            subjectIndices = [{ index: 1, name: '成绩' }];
            // Check if first row is string (header), if so skip
            if (jsonData[0] && typeof jsonData[0][1] === 'string') startRow = 1;
        }

        // 2. Extract Data
        for (let i = startRow; i < jsonData.length; i++) {
          const row = jsonData[i];
          if (!row || row.length === 0) continue;

          const rawName = row[nameIndex];
          if (!rawName) continue;
          
          const nameStr = String(rawName).trim();
          if (nameStr === '' || nameStr === 'undefined' || nameStr === 'null') continue;

          const studentSubjects: { name: string, score: number }[] = [];
          let totalScore = 0;

          subjectIndices.forEach(subj => {
              const rawVal = row[subj.index];
              let val = 0;
              
              if (typeof rawVal === 'number') {
                  val = rawVal;
              } else if (typeof rawVal === 'string') {
                  // Clean string (remove non-numeric chars except dot/minus) before parsing? 
                  // Usually simpler is better: parseFloat
                  val = parseFloat(rawVal);
              }
              
              if (!isNaN(val)) {
                  studentSubjects.push({ name: subj.name, score: val });
                  totalScore += val;
              } else {
                  // If a subject column has empty data, treat as 0
                  studentSubjects.push({ name: subj.name, score: 0 });
              }
          });

          // Only add student if they have subjects (even if 0)
          if (studentSubjects.length > 0) {
              students.push({
                  id: `stu-${i}-${Date.now()}`,
                  name: nameStr,
                  score: parseFloat(totalScore.toFixed(2)), // Fix JS floating point issues
                  subjects: studentSubjects
              });
          }
        }

        if (students.length === 0) {
          throw new Error("未找到有效的学生数据。请确保表格包含姓名列和至少一列数字成绩。");
        }

        resolve(students);
      } catch (err) {
        console.error("Excel Parse Error:", err);
        reject(err);
      }
    };

    reader.onerror = (err) => reject(new Error("读取文件失败"));
    reader.readAsArrayBuffer(file);
  });
};

export const generateMockData = (): Student[] => {
  const names = ['小明', '小红', '张伟', '李娜', '王强', '刘洋', '陈杰', '杨光', '赵云', '孙悟空', '诸葛亮', '曹操'];
  const subjectNames = ['语文', '数学', '英语', '综合'];
  
  return names.map((name, i) => {
      const subjects = subjectNames.map(sub => ({
          name: sub,
          score: Math.floor(Math.random() * 40) + 50 // 50-90
      }));
      const total = subjects.reduce((a, b) => a + b.score, 0);

      return {
        id: `mock-${i}`,
        name,
        score: total,
        subjects
      };
  });
};