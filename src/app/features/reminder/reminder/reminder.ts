import {
  Component,OnInit,OnDestroy,ChangeDetectorRef,ChangeDetectionStrategy
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { interval, Subscription } from 'rxjs';
import { MaterialModule } from '../../../core/shared/material.module';
import { NgxMaterialTimepickerModule } from 'ngx-material-timepicker';
import {provideNativeDateAdapter} from '@angular/material/core';

import {MatTimepickerModule} from '@angular/material/timepicker';
@Component({
  selector: 'app-reminder',
  standalone: true,
  providers: [provideNativeDateAdapter()],
  imports: [CommonModule, FormsModule, MaterialModule,MatTimepickerModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './reminder.html',
  styleUrl: './reminder.scss',
})
export class Reminder implements OnInit, OnDestroy {

  constructor(private cdr: ChangeDetectorRef) {}

  currentMinutes = 0;
  displayTime = '00:00';

  fastMode = false;
  timerSub!: Subscription;

  reminderText = '';
  reminderTime!: number;

  reminders: {
     id: number;
    text: string;
    timeInMinutes: number;
    completed: boolean;
  }[] = [];

  ngOnInit() {
  console.log('started');
  const now = new Date();
  const hours = now.getHours();
  const minutes = now.getMinutes();

  this.currentMinutes = hours * 60 + minutes;
  console.log(" this.currentMinutes", this.currentMinutes)
  this.updateTime();
  this.startTimer(60000);
    
   
  }

  startTimer(speed: number) {
    this.timerSub = interval(speed).subscribe(() => {
      this.currentMinutes++;
      this.updateTime();
      this.checkReminders();
    });
  }

  toggleFastTimer() {
    this.fastMode = !this.fastMode;
    this.timerSub.unsubscribe();
    this.startTimer(this.fastMode ? 1000 : 60000);
  }

  updateTime() {
    const hrs = Math.floor(this.currentMinutes / 60);
    const mins = this.currentMinutes % 60;

    this.displayTime = `${this.pad(hrs)}:${this.pad(mins)}`;
    console.log(' Current Time:', this.displayTime);
    this.cdr.detectChanges();
  }
setInitialTimeMinutes(date: Date): number {
  return date.getHours() * 60 + date.getMinutes();
}
  addReminder() {
    if (!this.reminderText || !this.reminderTime) {
      console.log('Reminder text or time missing');
      return;
    }
    console.log("this.reminderTime",this.reminderTime)
    const  d= new Date(this.reminderTime);
    console.log("d",d)
    const convertTime=this.setInitialTimeMinutes(d);
     console.log("convertTime",convertTime)
 const newId = this.getNextId();
    this.reminders.push({
      id: newId,
      text: this.reminderText,
      timeInMinutes: convertTime,
      completed: false
    });

    console.log("this.reminders",this.reminders);

    this.reminderText = '';
    this.reminderTime = 0;
  }
trackById(index: number, item: any) {
  return item.id;
}
getNextId(): number {
  if (this.reminders.length === 0) {
    return 1;
  }
  return this.reminders[this.reminders.length - 1].id + 1;
}
  checkReminders() {
    console.log("this.currentMinutes",this.currentMinutes);
     console.log("this.reminders",this.reminders);
    this.reminders.forEach(r => {
      if (!r.completed && this.currentMinutes >= r.timeInMinutes) {
        r.completed = true;
        console.log('completed');
      }
    });
  }

  pad(val: number): string {
    return val < 10 ? '0' + val : val.toString();
  }
convertMinutesToTime(minutes: number): string {
  const hrs24 = Math.floor(minutes / 60);
  const mins = minutes % 60;

  const ampm = hrs24 >= 12 ? 'PM' : 'AM';
  let hrs12 = hrs24 % 12;
  hrs12 = hrs12 ? hrs12 : 12; 

  return `${hrs12}:${mins.toString().padStart(2, '0')} ${ampm}`;
}

  ngOnDestroy() {
    this.timerSub.unsubscribe();
    
  }
}
