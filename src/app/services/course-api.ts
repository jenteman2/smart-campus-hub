import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { Course, WeekDay } from '../models/course';

@Injectable({ providedIn: 'root' })
export class CourseApi {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:3000/courses';

  private normalize = (course: Course): Course => ({
    ...course,
    day: (course.day ?? 'Monday') as WeekDay,
    startTime: course.startTime ?? '',
    endTime: course.endTime ?? '',
    room: course.room ?? ''
  });

  getCourses(): Observable<Course[]> {
    return this.http.get<Course[]>(this.apiUrl).pipe(
      map((data: Course[]) => data.map(this.normalize))
    );
  }

  addCourse(course: Omit<Course, 'id'>): Observable<Course> {
    return this.http.post<Course>(this.apiUrl, course).pipe(map(this.normalize));
  }

  updateCourse(course: Course): Observable<Course> {
    return this.http.put<Course>(`${this.apiUrl}/${course.id}`, course).pipe(map(this.normalize));
  }

  deleteCourse(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
