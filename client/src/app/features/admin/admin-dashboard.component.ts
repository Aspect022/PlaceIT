import { Component, OnInit, signal } from '@angular/core';
import { BaseChartDirective } from 'ng2-charts';
import { ApiService } from '../../core/services/api.service';

@Component({
  standalone: true,
  imports: [BaseChartDirective],
  template: `
    <section class="page">
      <div>
        <p class="eyebrow">Placement office</p>
        <h1>Live dashboard</h1>
      </div>

      <div class="grid cols-3">
        @for (item of metricItems(); track item.label) {
          <article class="card metric">
            <span>{{ item.label }}</span>
            <strong>{{ item.value }}</strong>
          </article>
        }
      </div>

      <article class="card">
        <h2>Department placements</h2>
        <canvas
          baseChart
          [data]="chartData()"
          [options]="{ responsive: true }"
          type="bar"
        ></canvas>
      </article>

      <article class="card">
        <h2>Drive summary</h2>
        <table class="table">
          <thead>
            <tr>
              <th>Company</th>
              <th>Drive</th>
              <th>Status</th>
              <th>Applicants</th>
              <th>Offers</th>
            </tr>
          </thead>
          <tbody>
            @for (drive of driveSummary(); track drive['title']) {
              <tr>
                <td>{{ drive['companyName'] }}</td>
                <td>{{ drive['title'] }}</td>
                <td>{{ drive['status'] }}</td>
                <td>{{ drive['applicantCount'] }}</td>
                <td>{{ drive['offerCount'] }}</td>
              </tr>
            }
          </tbody>
        </table>
      </article>
    </section>
  `,
})
export class AdminDashboardComponent implements OnInit {
  readonly totals = signal<Record<string, number>>({});
  readonly departmentBreakdown = signal<Array<{ _id: string; total: number; placed: number }>>([]);
  readonly driveSummary = signal<Array<Record<string, unknown>>>([]);
  readonly chartData = signal({
    labels: [] as string[],
    datasets: [
      { data: [] as number[], label: 'Placed', backgroundColor: '#2563eb' },
      { data: [] as number[], label: 'Not placed', backgroundColor: '#94a3b8' },
    ],
  });

  constructor(private readonly api: ApiService) {}

  ngOnInit() {
    this.api.dashboard().subscribe((data) => {
      this.totals.set(data.totals);
      this.departmentBreakdown.set(data.departmentBreakdown);
      this.driveSummary.set(data.driveSummary);
      this.chartData.set({
        labels: data.departmentBreakdown.map((item) => item._id || 'Unknown'),
        datasets: [
          { data: data.departmentBreakdown.map((item) => item.placed), label: 'Placed', backgroundColor: '#2563eb' },
          {
            data: data.departmentBreakdown.map((item) => item.total - item.placed),
            label: 'Not placed',
            backgroundColor: '#94a3b8',
          },
        ],
      });
    });
  }

  metricItems() {
    const totals = this.totals();
    return [
      { label: 'Students', value: totals['totalStudents'] || 0 },
      { label: 'Placed', value: totals['placedStudents'] || 0 },
      { label: 'Active drives', value: totals['activeDrives'] || 0 },
      { label: 'Pending shortlists', value: totals['pendingShortlists'] || 0 },
      { label: 'Pending companies', value: totals['pendingCompanies'] || 0 },
    ];
  }
}
