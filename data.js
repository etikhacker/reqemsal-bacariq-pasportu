// Fictional, public demonstration records only.
const samplePerson = { name: 'Murad Əliyev', role: 'Front-end proqramçı', city: 'Bakı, Azərbaycan', id: 'RBP-2026-0842' };

const skills = [
  ['JavaScript', 95], ['React', 90], ['HTML və CSS', 88], ['TypeScript', 85],
  ['UI/UX dizayn', 80], ['Git', 78], ['Node.js', 75], ['SQL', 72],
  ['Python', 70], ['Figma', 68], ['Komanda işi', 90], ['Məlumatların təhlili', 76]
].map(([title,score])=>({title,score}));

const certificates = [
  ['Google UX Design', 'Google', 'google', '12.11.2026', [4,9]],
  ['Frontend Developer', 'Meta', 'meta', '24.09.2026', [0,1,2,5]],
  ['Azure Fundamentals', 'Microsoft', 'microsoft', '08.07.2026', [7,6]],
  ['JavaScript Algorithms and Data Structures', 'freeCodeCamp', 'code', '16.05.2026', [0]],
  ['GitHub Foundations', 'GitHub', 'github', '11.03.2026', [5,10]],
  ['Data Analytics', 'Google', 'google', '18.12.2025', [7,11]],
  ['Programming with Python', 'Meta', 'meta', '07.10.2025', [8]],
  ['Responsive Web Design', 'freeCodeCamp', 'code', '15.06.2025', [2]]
].map(([title,org,logo,date,tags],i)=>({ title,org,logo,date,tags,id:'SRT-'+(8042-i) }));

const projects = [
  ['Rəqəmsal kənd', 'İnnovasiya və Rəqəmsal İnkişaf Agentliyi', '10.11.2026', 'Front-end proqramçı', 'Kənd sakinləri üçün yerli xidmətlərin axtarış səhifəsini hazırlayıb.', [1,3,10]],
  ['Açıq məlumat xəritəsi', 'ASAN xidmət', '28.08.2026', 'İnterfeys dizayneri', 'Xidmət mərkəzlərinin interaktiv xəritəsi üçün mobil prototip hazırlayıb.', [4,9]],
  ['Tələbə portalı', 'Elm və Təhsil Nazirliyi', '04.04.2026', 'Proqramçı', 'Təlim qeydiyyatı və tələbə kabinetinin hazırlanmasında iştirak edib.', [0,1,2,6]],
  ['Yaşıl şəhər', 'Gənclər Fondu', '17.11.2025', 'Məlumat analitiki', 'Tullantıların təkrar emalı haqqında məlumatları təhlil edib.', [7,8,11]],
  ['Könüllülər şəbəkəsi', 'ASAN Könüllüləri', '12.08.2025', 'Könüllü', 'Tədbir təqviminin hazırlanmasında iştirak edib.', [2,5,10]]
].map(([title,org,date,role,description,tags],i)=>({title,org,date,role,description,tags,id:'LYH-'+(4612-i)}));

const courses = [
  ['TypeScript ilə veb proqramlaşdırma', 'Technest', '06.11.2026', 48, [0,3]],
  ['İnterfeys dizaynı', 'Code Academy', '14.08.2026', 36, [4,9]],
  ['React ilə tətbiqlərin hazırlanması', 'Technest', '21.06.2026', 64, [0,1,2]],
  ['Layihələrin idarə edilməsi', 'ASAN Könüllüləri', '09.03.2026', 16, [10]],
  ['Verilənlər bazasına giriş', 'STEP IT Academy', '19.12.2025', 32, [7,11]],
  ['Veb proqramlaşdırmanın əsasları', 'Code Academy', '24.04.2025', 80, [2,5,6]]
].map(([title,org,date,hours,tags],i)=>({title,org,date,hours,tags,id:'TLM-'+(2107-i)}));

const sections = {
  sertifikatlar: { label:'Sertifikatlarım', short:'Sertifikatlar', unit:'Sertifikat', icon:'certificate', color:'blue', items:certificates },
  layiheler: { label:'Layihələrim', short:'Layihələr', unit:'Layihə', icon:'folder-simple', color:'purple', items:projects },
  bacariqlar: { label:'Bacarıqlarım', short:'Bacarıqlar', unit:'Bacarıq', icon:'stack', color:'teal', items:skills },
  telimler: { label:'Təlimlərim', short:'Təlimlər', unit:'Təlim', icon:'graduation-cap', color:'orange', items:courses }
};
