import bcrypt from 'bcryptjs';
import { connectDb } from '../config/db.js';
import { Announcement } from '../models/announcement.model.js';
import { Application } from '../models/application.model.js';
import { Company } from '../models/company.model.js';
import { Drive } from '../models/drive.model.js';
import { User } from '../models/user.model.js';

await connectDb();

await Promise.all([
  User.deleteMany({}),
  Company.deleteMany({}),
  Drive.deleteMany({}),
  Application.deleteMany({}),
  Announcement.deleteMany({}),
]);

const passwordHash = await bcrypt.hash('Password123', 12);

const officer = await User.create({
  name: 'Placement Officer',
  email: 'officer@placeit.edu',
  passwordHash,
  role: 'officer',
  isApproved: true,
});

const hr = await User.create({
  name: 'Aarav HR',
  email: 'hr@techvista.com',
  passwordHash,
  role: 'hr',
  isApproved: true,
});

const students = await User.create([
  {
    name: 'Nisha Rao',
    email: 'nisha@placeit.edu',
    passwordHash,
    role: 'student',
    collegeId: 'CSE001',
    department: 'Computer Science',
    branch: 'CSE',
    graduationYear: 2026,
    cgpa: 8.7,
    skills: ['Angular', 'Node.js', 'MongoDB'],
    isApproved: true,
  },
  {
    name: 'Kabir Shah',
    email: 'kabir@placeit.edu',
    passwordHash,
    role: 'student',
    collegeId: 'ECE014',
    department: 'Electronics',
    branch: 'ECE',
    graduationYear: 2026,
    cgpa: 7.9,
    skills: ['Python', 'SQL'],
    isApproved: true,
  },
  {
    name: 'Meera Iyer',
    email: 'meera@placeit.edu',
    passwordHash,
    role: 'student',
    collegeId: 'CSE022',
    department: 'Computer Science',
    branch: 'CSE',
    graduationYear: 2026,
    cgpa: 9.1,
    skills: ['React', 'Express', 'DSA'],
    isApproved: true,
  },
]);

const company = await Company.create({
  name: 'TechVista Labs',
  website: 'https://techvista.example',
  hrUserId: hr.id,
  isApproved: true,
});

const drive = await Drive.create({
  companyId: company.id,
  title: 'Software Engineer Trainee',
  description: 'Full-stack engineering role for students comfortable with web fundamentals and problem solving.',
  ctc: '8 LPA',
  jobType: 'FTE',
  eligibility: { minCGPA: 7.5, branches: ['CSE', 'ECE'], graduationYear: 2026 },
  rounds: [{ name: 'Aptitude' }, { name: 'Technical' }, { name: 'HR' }],
  status: 'open',
  applicationDeadline: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
  createdBy: officer.id,
});

await Application.create([
  { studentId: students[0].id, driveId: drive.id, status: 'shortlisted', currentRound: 0 },
  { studentId: students[2].id, driveId: drive.id, status: 'r1', currentRound: 1 },
]);

await Announcement.create({
  title: 'Resume review window opens Monday',
  body: 'Upload your latest resume before applying to upcoming product company drives.',
  createdBy: officer.id,
});

console.log('Seed complete.');
console.log('Officer: officer@placeit.edu / Password123');
console.log('HR: hr@techvista.com / Password123');
console.log('Student: nisha@placeit.edu / Password123');

process.exit(0);
