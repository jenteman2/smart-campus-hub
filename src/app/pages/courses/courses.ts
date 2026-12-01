import { NgClass, NgStyle } from '@angular/common';
import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Course, CourseLevel, COURSE_LEVELS, WeekDay, WEEK_DAYS } from '../../models/course';
import { User } from '../../models/user';
import { AuthService } from '../../services/auth';
import { CourseApi } from '../../services/course-api';

@Component({
  selector: 'app-courses',
  imports: [ReactiveFormsModule, FormsModule, NgClass, NgStyle],
  styleUrl: './courses.css',
  templateUrl: './courses.html',
})
export class Courses {
  private courseApi = inject(CourseApi);
  private auth = inject(AuthService);
  private fb = inject(FormBuilder);
  private cdr = inject(ChangeDetectorRef);

  courses: Course[] = [];
  teachers: User[] = [];
  levels: CourseLevel[] = COURSE_LEVELS;
  days: WeekDay[] = WEEK_DAYS;
  message = '';
  typeMessage = '';
  search = '';
  levelFilter = 'All';
  editing = false;
  editedCourseId = 0;

  form = this.fb.nonNullable.group({
    title: ['', [Validators.required]],
    teacher: ['', [Validators.required]],
    level: ['' as CourseLevel | '', [Validators.required]],
    credits: [1, [Validators.required, Validators.min(1), Validators.max(10)]],
    description: ['', [Validators.required, Validators.minLength(10)]],
    day: ['Monday' as WeekDay, [Validators.required]],
    startTime: ['', [Validators.required]],
    endTime: ['', [Validators.required]],
    room: ['', [Validators.required]]
  });

  constructor() {
    this.loadCourses();
    this.auth.getUsers().subscribe({
      next: (data: User[]) => {
        this.teachers = data;
        this.cdr.markForCheck();
      },
      error: () => {}
    });
  }

  get user() {
    return this.auth.user();
  }

  get isAdmin(): boolean {
    return this.auth.hasRole('administrator');
  }

  get isTeacher(): boolean {
    return this.auth.hasRole('teacher');
  }

  get isStudent(): boolean {
    return this.auth.hasRole('student');
  }

  get teacherOptions(): string[] {
    const names = [
      ...this.teachers.filter((user: User) => user.role === 'teacher').map((user: User) => user.name),
      this.form.controls.teacher.value.trim()
    ];

    return [...new Set(names)]
      .filter((name: string) => name !== '')
      .sort((a: string, b: string) => a.localeCompare(b));
  }

  get filteredCourses(): Course[] {
    const query = this.search.trim().toLowerCase();
    const signedInName = this.user?.name.trim().toLowerCase() ?? '';
    const year = this.user?.year;

    return this.courses.filter((course: Course) => {
      const matches = query === '' || course.title.toLowerCase().includes(query);
      const roleOk = this.isTeacher
        ? course.teacher.trim().toLowerCase() === signedInName
        : this.isStudent
          ? !!year && course.level === year
          : true;
      const levelOk = this.isStudent || this.levelFilter === 'All' || course.level === this.levelFilter;
      return matches && roleOk && levelOk;
    });
  }

  get hasTimetable(): boolean {
    return this.filteredCourses.some((course: Course) => !!course.startTime && !!course.endTime);
  }

  timetableForDay(day: WeekDay): Course[] {
    return this.filteredCourses
      .filter((course: Course) => course.day === day)
      .sort((a: Course, b: Course) => a.startTime.localeCompare(b.startTime));
  }

  courseImage(course: Course): string {
    const text = `${course.title} ${course.description}`.toLowerCase();
    if (/lab|computer|network|programming|web|angular|database|algorithm/.test(text)) {
      return '/images/lab.svg';
    }
    if (/process|chemical|mechanical|machine/.test(text)) {
      return '/images/section-process.svg';
    }
    return '/images/classroom.svg';
  }

  changeYear(year: string): void {
    const current = this.user;
    if (!current || !year) {
      return;
    }

    this.auth.updateUser({ ...current, year: year as CourseLevel }).subscribe({
      next: (saved) => {
        this.auth.setUser(saved);
        this.levelFilter = 'All';
        this.typeMessage = 'success';
        this.message = `Your year is now ${saved.year}.`;
        this.cdr.markForCheck();
      },
      error: () => {
        this.typeMessage = 'error';
        this.message = 'Unable to save your year. Please start json-server.';
        this.cdr.markForCheck();
      }
    });
  }

  loadCourses(): void {
    this.courseApi.getCourses().subscribe({
      next: (data: Course[]) => {
        this.courses = data;
        this.cdr.markForCheck();
      },
      error: () => {
        this.typeMessage = 'error';
        this.message = 'Unable to load courses. Please start json-server.';
        this.cdr.markForCheck();
      }
    });
  }

  saveCourse(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const values = this.form.getRawValue();

    if (values.endTime <= values.startTime) {
      this.typeMessage = 'error';
      this.message = 'End time must be after start time.';
      return;
    }

    const conflict = this.courses.find((course: Course) =>
      course.id !== this.editedCourseId &&
      course.day === values.day &&
      values.startTime < course.endTime &&
      values.endTime > course.startTime &&
      (course.teacher.trim().toLowerCase() === values.teacher.trim().toLowerCase() ||
        course.level === values.level ||
        (!!values.room && !!course.room && course.room.toLowerCase() === values.room.toLowerCase()))
    );

    if (conflict) {
      this.typeMessage = 'error';
      this.message = `This time slot conflicts with "${conflict.title}" for the same teacher, year or room.`;
      return;
    }

    const courseData = {
      ...values,
      level: values.level as CourseLevel,
      day: values.day as WeekDay
    };

    if (this.editing) {
      const updated: Course = { id: this.editedCourseId, ...courseData };
      this.courseApi.updateCourse(updated).subscribe({
        next: () => {
          this.typeMessage = 'success';
          this.message = 'Course updated successfully.';
          this.resetForm();
          this.loadCourses();
          this.cdr.markForCheck();
        },
        error: () => {
          this.typeMessage = 'error';
          this.message = 'Unable to update the course.';
          this.cdr.markForCheck();
        }
      });
    } else {
      const created: Omit<Course, 'id'> = courseData;
      this.courseApi.addCourse(created).subscribe({
        next: () => {
          this.typeMessage = 'success';
          this.message = 'Course added successfully.';
          this.resetForm();
          this.loadCourses();
          this.cdr.markForCheck();
        },
        error: () => {
          this.typeMessage = 'error';
          this.message = 'Unable to add the course.';
          this.cdr.markForCheck();
        }
      });
    }
  }

  startEdit(course: Course): void {
    this.editing = true;
    this.editedCourseId = course.id;
    this.form.patchValue(course);
    this.message = '';
  }

  cancelEdit(): void {
    this.resetForm();
  }

  resetForm(): void {
    this.editing = false;
    this.editedCourseId = 0;
    this.form.reset({
      title: '',
      teacher: '',
      level: '',
      credits: 1,
      description: '',
      day: 'Monday',
      startTime: '',
      endTime: '',
      room: ''
    });
  }

  deleteCourse(course: Course): void {
    if (!confirm(`Are you sure you want to delete "${course.title}"?`)) {
      return;
    }

    this.courseApi.deleteCourse(course.id).subscribe({
      next: () => {
        this.typeMessage = 'success';
        this.message = 'Course deleted successfully.';
        this.loadCourses();
        this.cdr.markForCheck();
      },
      error: () => {
        this.typeMessage = 'error';
        this.message = 'Unable to delete the course.';
        this.cdr.markForCheck();
      }
    });
  }
}
