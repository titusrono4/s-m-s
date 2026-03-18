export enum EventType {
  Academic = 'academic',
  Holiday = 'holiday',
  Meeting = 'meeting',
  Sports = 'sports',
  Exam = 'exam',
  Cultural = 'cultural',
  ParentMeeting = 'parent_meeting',
  StaffMeeting = 'staff_meeting',
  Workshop = 'workshop',
  FieldTrip = 'field_trip',
  Other = 'other',
}

export enum EventVisibility {
  Public = 'public',
  Private = 'private',
  Internal = 'internal',
}

export enum EventStatus {
  Scheduled = 'scheduled',
  Ongoing = 'ongoing',
  Completed = 'completed',
  Cancelled = 'cancelled',
  Postponed = 'postponed',
}

export enum RecurrencePattern {
  None = 'none',
  Daily = 'daily',
  Weekly = 'weekly',
  BiWeekly = 'biweekly',
  Monthly = 'monthly',
  Yearly = 'yearly',
}

export enum TargetAudience {
  All = 'all',
  Students = 'students',
  Teachers = 'teachers',
  Parents = 'parents',
  Staff = 'staff',
  Admins = 'admins',
}

export interface EventLocation {
  name?: string;
  address?: string;
  room?: string;
  isOnline?: boolean;
  meetingLink?: string;
}

export interface EventAttachment {
  name: string;
  url: string;
  type?: string;
  size?: number;
}

export interface RecurrenceConfig {
  pattern: RecurrencePattern;
  interval?: number;
  daysOfWeek?: number[];
  endDate?: string;
  occurrences?: number;
}

export interface EventReminder {
  minutesBefore: number;
  type: 'email' | 'notification' | 'sms';
  sent?: boolean;
}

export interface SchoolEvent {
  _id: string;
  organizationId: string;
  branchId: string;
  title: string;
  description?: string;
  eventType: EventType;
  status: EventStatus;
  visibility: EventVisibility;
  startDate: string;
  endDate: string;
  isAllDay: boolean;
  startTime?: string;
  endTime?: string;
  academicYearId?: string;
  term?: string;
  location?: EventLocation;
  targetAudiences: TargetAudience[];
  targetClasses?: string[];
  targetGrades?: string[];
  recurrence?: RecurrenceConfig;
  parentEventId?: string;
  attachments: EventAttachment[];
  reminders: EventReminder[];
  color?: string;
  icon?: string;
  createdBy?: string;
  organizer?: string;
  requiresRsvp?: boolean;
  maxParticipants?: number;
  participants?: string[];
  priority: 'low' | 'medium' | 'high';
  internalNotes?: string;
  isDeleted?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface EventFilters {
  eventType?: EventType | EventType[];
  status?: EventStatus | EventStatus[];
  dateFrom?: string;
  dateTo?: string;
  academicYearId?: string;
  term?: string;
  targetClasses?: string[];
  targetGrades?: string[];
  visibility?: string;
  priority?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export interface EventStats {
  total: number;
  byType: Record<string, number>;
  byStatus: Record<string, number>;
  upcoming: number;
  thisMonth: number;
  thisWeek: number;
}

export interface EventsResponse {
  events: SchoolEvent[];
  total: number;
  page: number;
  totalPages: number;
}

export interface CreateEventDto {
  title: string;
  description?: string;
  eventType: EventType;
  status?: EventStatus;
  visibility?: EventVisibility;
  startDate: string;
  endDate: string;
  isAllDay?: boolean;
  startTime?: string;
  endTime?: string;
  academicYearId?: string;
  term?: string;
  location?: EventLocation;
  targetAudiences?: TargetAudience[];
  targetClasses?: string[];
  targetGrades?: string[];
  recurrence?: RecurrenceConfig;
  attachments?: EventAttachment[];
  reminders?: EventReminder[];
  color?: string;
  icon?: string;
  organizer?: string;
  requiresRsvp?: boolean;
  maxParticipants?: number;
  priority?: 'low' | 'medium' | 'high';
  internalNotes?: string;
}

export interface CalendarDay {
  date: Date;
  dayNumber: number;
  isCurrentMonth: boolean;
  isToday: boolean;
  events: SchoolEvent[];
}

export interface CalendarWeek {
  days: CalendarDay[];
}
