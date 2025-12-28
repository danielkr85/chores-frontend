import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CalendarModule, CalendarEvent, CalendarView, CalendarDateFormatter } from 'angular-calendar';
import { startOfDay, startOfMonth, endOfMonth, startOfWeek, endOfWeek, addDays, getDay } from 'date-fns';
import { Subject } from 'rxjs';
import { ChoreService } from '../services/chore.service';
import { Chore } from '../models/chore.model';

@Component({
  selector: 'app-calendar',
  standalone: true,
  imports: [CommonModule, CalendarModule],
  templateUrl: './calendar.component.html',
  styleUrl: './calendar.component.css',
  providers: [
    {
      provide: CalendarDateFormatter,
      useClass: CalendarDateFormatter,
    },
  ],
})
export class CalendarComponent implements OnInit {
  view: CalendarView = CalendarView.Month;
  CalendarView = CalendarView;
  viewDate: Date = new Date();
  activeDayIsOpen: boolean = false;
  events: CalendarEvent[] = [];

  constructor(private choreService: ChoreService) {}

  ngOnInit(): void {
    this.fetchChores();
  }

  fetchChores(): void {
    this.choreService.getChores().subscribe((chores: Chore[]) => {
      this.events = this.mapChoresToEvents(chores);
    });
  }

  mapChoresToEvents(chores: Chore[]): CalendarEvent[] {
    const events: CalendarEvent[] = [];
    const now = new Date();
    // Generate events for the current month window + some buffer.
    // Ideally, we might want to regenerate when viewDate changes, but for simplicity let's do this month
    // plus minus one month. Or simpler: just current year?
    // Let's do current month window.
    // Actually, to make it robust for navigation, let's generate for a reasonable range around viewDate
    // or just handle the logic to repeat infinitely.
    // angular-calendar expects an array of events. We have to materialize recurrence.
    // Let's generate for the current year to be safe for now.

    const start = startOfMonth(this.viewDate);
    const end = endOfMonth(this.viewDate);

    // Let's expand the range a bit for better UX when navigating
    // Or, we can just regenerate events on month change. But let's generate for +/- 3 months for now.
    // Actually, simple implementation: generate for current month.

    // Better: generate for the entire current year.
    const yearStart = new Date(now.getFullYear(), 0, 1);
    const yearEnd = new Date(now.getFullYear(), 11, 31);

    // Wait, simpler: iterate through each day of the year and check if chore applies.

    for (let d = yearStart; d <= yearEnd; d = addDays(d, 1)) {
        const dayOfWeek = d.getDay(); // 0 = Sunday, 1 = Monday, etc.
        const dayName = this.getDayName(dayOfWeek).toUpperCase();

        chores.forEach(chore => {
            if (chore.frequency.type === 'DAILY') {
                events.push({
                    start: startOfDay(d),
                    title: chore.name,
                    allDay: true,
                    // You can add colors or other properties here
                });
            } else if (chore.frequency.type === 'WEEKLY') {
                if (chore.frequency.choreDay === dayName) {
                    events.push({
                        start: startOfDay(d),
                        title: chore.name,
                        allDay: true
                    });
                }
            }
        });
    }

    return events;
  }

  getDayName(dayIndex: number): string {
    const days = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
    return days[dayIndex];
  }

  setView(view: CalendarView) {
    this.view = view;
  }

  closeOpenMonthViewDay() {
    this.activeDayIsOpen = false;
  }

  dayClicked({ date, events }: { date: Date; events: CalendarEvent[] }): void {
    if (isSameMonth(date, this.viewDate)) {
      if (
        (isSameDay(this.viewDate, date) && this.activeDayIsOpen === true) ||
        events.length === 0
      ) {
        this.activeDayIsOpen = false;
      } else {
        this.activeDayIsOpen = true;
      }
      this.viewDate = date;
    }
  }
}

// Helper functions needed for dayClicked logic
function isSameMonth(dateLeft: Date, dateRight: Date): boolean {
  return dateLeft.getMonth() === dateRight.getMonth() && dateLeft.getFullYear() === dateRight.getFullYear();
}

function isSameDay(dateLeft: Date, dateRight: Date): boolean {
    return dateLeft.getDate() === dateRight.getDate() &&
           dateLeft.getMonth() === dateRight.getMonth() &&
           dateLeft.getFullYear() === dateRight.getFullYear();
}
