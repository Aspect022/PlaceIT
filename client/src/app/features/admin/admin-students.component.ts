import { Component, OnInit, signal } from '@angular/core';
import { environment } from '../../../environments/environment';
import { ApiService } from '../../core/services/api.service';
import { User } from '../../shared/models/domain.models';

@Component({
  standalone: true,
  template: `
    <section class="page">
      <div>
        <p class="eyebrow">Student directory</p>
        <h1>Registered students</h1>
      </div>

      <article class="card">
        <table class="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Department</th>
              <th>CGPA</th>
              <th>Resume</th>
            </tr>
          </thead>
          <tbody>
            @for (student of students(); track student._id) {
              <tr>
                <td>{{ student.name }}</td>
                <td>{{ student.email }}</td>
                <td>{{ student.department || '-' }}</td>
                <td>{{ student.cgpa || '-' }}</td>
                <td>
                  @if (student.resumeUrl) {
                    <a [href]="filesUrl + student.resumeUrl" target="_blank">View</a>
                  } @else {
                    -
                  }
                </td>
              </tr>
            }
          </tbody>
        </table>
      </article>
    </section>
  `,
})
export class AdminStudentsComponent implements OnInit {
  readonly filesUrl = environment.filesUrl;
  readonly students = signal<User[]>([]);

  constructor(private readonly api: ApiService) {}

  ngOnInit() {
    this.api.users('student').subscribe(({ users }) => this.students.set(users));
  }
}
