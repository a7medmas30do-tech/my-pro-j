// مصفوفة حفظ الطلاب
const studentsList = [];

// التحقق من أن القيمة موجودة ورقمية وتقع بين 0 و100
function validateMark(value, fieldName) {
  if (value === "" || value === null || value === undefined) {
    throw new Error(`حقل ${fieldName} مطلوب ولا يمكن تركه فارغاً.`);
  }

  const numberValue = Number(value);
  if (!Number.isFinite(numberValue)) {
    throw new Error(`حقل ${fieldName} يجب أن يحتوي على رقم صحيح.`);
  }

  if (numberValue < 0 || numberValue > 100) {
    throw new Error(`قيمة ${fieldName} يجب أن تكون بين 0 و100.`);
  }

  return numberValue;
}

class Student {
  #grade1;
  #grade2;
  #grade3;
  #attendance;

  constructor(name, grade1, grade2, grade3, attendance) {
    const cleanName = String(name).trim();
    if (!cleanName) {
      throw new Error("يرجى إدخال اسم الطالب.");
    }

    this.name = cleanName;
    this.grade1 = grade1;
    this.grade2 = grade2;
    this.grade3 = grade3;
    this.attendance = attendance;
  }

  set grade1(value) {
    this.#grade1 = validateMark(value, "المادة الأولى");
  }
  get grade1() { return this.#grade1; }

  set grade2(value) {
    this.#grade2 = validateMark(value, "المادة الثانية");
  }
  get grade2() { return this.#grade2; }

  set grade3(value) {
    this.#grade3 = validateMark(value, "المادة الثالثة");
  }
  get grade3() { return this.#grade3; }

  set attendance(value) {
    this.#attendance = validateMark(value, "نسبة الحضور");
  }
  get attendance() { return this.#attendance; }

  get average() {
    return (this.#grade1 + this.#grade2 + this.#grade3) / 3;
  }
}

// الإمساك بعناصر الصفحة
const studentNameInput = document.getElementById("studentName");
const grade1Input = document.getElementById("grade1");
const grade2Input = document.getElementById("grade2");
const grade3Input = document.getElementById("grade3");
const attendanceInput = document.getElementById("attendance");
const addStudentBtn = document.getElementById("addStudentBtn");
const mercyBtn = document.getElementById("mercyBtn");
const errorBox = document.getElementById("errorBox");
const studentsListBox = document.getElementById("studentsList");
const studentsCount = document.getElementById("studentsCount");
const reportBox = document.getElementById("reportBox");

function clearInputs() {
  studentNameInput.value = "";
  grade1Input.value = "";
  grade2Input.value = "";
  grade3Input.value = "";
  attendanceInput.value = "";
  studentNameInput.focus();
}

function showError(message) {
  errorBox.textContent = message;
  errorBox.classList.remove("d-none");
}

function clearError() {
  errorBox.textContent = "";
  errorBox.classList.add("d-none");
}

// إضافة طالب جديد مع اصطياد الأخطاء
addStudentBtn.onclick = function () {
  clearError();

  try {
    const student = new Student(
      studentNameInput.value,
      grade1Input.value,
      grade2Input.value,
      grade3Input.value,
      attendanceInput.value
    );

    studentsList.push(student);

    if (studentsList.length === 1) {
      studentsListBox.innerHTML = "";
    }

    const item = document.createElement("div");
    item.className = "student-item";

    const details = document.createElement("div");
    const name = document.createElement("div");
    name.className = "student-name";
    name.textContent = student.name;

    const meta = document.createElement("div");
    meta.className = "student-meta";
    meta.textContent = `المتوسط: ${student.average.toFixed(2)}% · الحضور: ${student.attendance}%`;

    details.append(name, meta);
    item.append(details);
    studentsListBox.append(item);

    studentsCount.textContent = `${studentsList.length} طالب`;
    reportBox.innerHTML = '<p class="empty-state mb-0">تم تحديث قائمة الطلاب. اضغط على «تفعيل لجنة الرأفة» لعرض التقرير.</p>';
    clearInputs();
  } catch (error) {
    showError(error.message);
  }
};

// لجنة الرأفة: Filter ثم Map ثم Reduce
mercyBtn.onclick = function () {
  clearError();

  const strugglingStudents = studentsList.filter(student =>
    student.average >= 40 && student.average <= 49
  );

  if (strugglingStudents.length === 0) {
    reportBox.innerHTML = `
      <div class="alert alert-info mb-0">
        لا يوجد طلاب متوسط درجاتهم بين 40 و49، لذلك لا توجد حالات تحتاج إلى لجنة الرأفة.
      </div>`;
    return;
  }

  const studentsAfterMercy = strugglingStudents.map(student => ({
    name: student.name,
    oldAverage: student.average,
    newAverage: student.average + 5
  }));

  const totalAfterMercy = studentsAfterMercy.reduce(
    (total, student) => total + student.newAverage,
    0
  );

  const generalAverage = totalAfterMercy / studentsAfterMercy.length;

  const studentsHtml = studentsAfterMercy.map(student => `
    <div class="report-student">
      <div>
        <strong>${escapeHtml(student.name)}</strong>
        <div class="student-meta">المتوسط قبل الرأفة: ${student.oldAverage.toFixed(2)}</div>
      </div>
      <span class="report-average">${student.newAverage.toFixed(2)} بعد الرأفة</span>
    </div>
  `).join("");

  reportBox.innerHTML = `
    <div class="report-summary">
      <div>عدد الطلاب المتعثرين: <strong>${studentsAfterMercy.length}</strong></div>
      <div>المتوسط العام بعد الرأفة: <strong>${generalAverage.toFixed(2)}</strong></div>
    </div>
    <h3 class="h6 fw-bold mb-2">أسماء الطلاب ونتائجهم</h3>
    <div class="report-students">${studentsHtml}</div>
  `;
};

// حماية أسماء الطلاب عند إدراجها داخل HTML
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}
