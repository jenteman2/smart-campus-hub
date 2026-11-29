import { NgClass, NgStyle } from '@angular/common';
import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Course, CourseLevel } from '../../models/course';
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
  message = '';
  typeMessage = '';
  search = '';
  levelFilter = 'All';
  editing = false;
  editedCourseId = 0;

  /** Reactive form to add or edit a course. */
  form = this.fb.nonNullable.group({
    title: ['', [Validators.required]],
    teacher: ['', [Validators.required]],
    level: ['' as CourseLevel | '', [Validators.required]],
    credits: [1, [Validators.required, Validators.min(1), Validators.max(10)]],
    description: ['', [Validators.required, Validators.minLength(10)]]
  });

  /** Load courses on startup. */
  constructor() {
    this.loadCourses();
  }

  /** Only administrators can manage courses. */
  get isAdmin(): boolean {
    return this.auth.hasRole('administrator');
  }

  /** Search by title and filter by level. */
  get filteredCourses(): Course[] {
    const query = this.search.trim().toLowerCase();
    return this.courses.filter((course: Course) => {
      const matches = query === '' || course.title.toLowerCase().includes(query);
      const levelOk = this.levelFilter === 'All' || course.level === this.levelFilter;
      return matches && levelOk;
    });
  }

  /** Pick an illustrative image for a course. */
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

  /** Load courses from json-server. */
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

  /** Add or update a course. */
  saveCourse(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const values = this.form.getRawValue();

    if (this.editing) {
      const updated: Course = { id: this.editedCourseId, ...values, level: values.level as CourseLevel };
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
      const created: Omit<Course, 'id'> = { ...values, level: values.level as CourseLevel };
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

  /** Fill the form with the course to edit. */
  startEdit(course: Course): void {
    this.editing = true;
    this.editedCourseId = course.id;
    this.form.patchValue(course);
    this.message = '';
  }

  /** Cancel the current edit. */
  cancelEdit(): void {
    this.resetForm();
  }

  /** Reset the reactive form. */
  resetForm(): void {
    this.editing = false;
    this.editedCourseId = 0;
    this.form.reset({
      title: '',
      teacher: '',
      level: '',
      credits: 1,
      description: ''
    });
  }

  /** Delete a course after confirmation. */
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
