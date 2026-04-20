/**
 * SCRIMS — K J College of Engineering & Management Research (KJCOEMR), Pune
 * Full database seed with realistic campus data.
 * Run: node seed.js (from server/) or npm run seed
 */

import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import { Booking } from './models/Booking.js';
import { Issue } from './models/Issue.js';
import { MaintenanceLog } from './models/MaintenanceLog.js';
import { Notification } from './models/Notification.js';
import { Resource } from './models/Resource.js';
import { SystemSettings } from './models/SystemSettings.js';
import { User } from './models/User.js';

dotenv.config();

const SALT_ROUNDS = 12;

function hash(p) {
  return bcrypt.hash(p, SALT_ROUNDS);
}

/** Clear all collections used by SCRIMS */
async function wipeAll(step) {
  console.log(`[${step}] Clearing collections…`);
  await Promise.all([
    MaintenanceLog.deleteMany({}),
    Notification.deleteMany({}),
    Issue.deleteMany({}),
    Booking.deleteMany({}),
    Resource.deleteMany({}),
    User.deleteMany({}),
    SystemSettings.deleteMany({}),
  ]);
}

function dayStart(daysFromToday) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + daysFromToday);
  return d;
}

/** Random Date between a and b */
function rndBetween(a, b) {
  return new Date(a.getTime() + Math.random() * (b.getTime() - a.getTime()));
}

/** Spread createdAt within last `days` days */
function rndCreatedInPastDays(days = 30) {
  const end = new Date();
  const start = new Date();
  start.setDate(start.getDate() - days);
  return rndBetween(start, end);
}

const SETTINGS_DOC = {
  systemName: 'SCRIMS - KJCOEMR',
  instituteName: 'K J College of Engineering & Management Research, Pune',
  instituteCode: 'EN6320',
  address: 'Near Khadimachine Chowk, Kondhwa Annexe, Pune 411 048',
  phone: '8446021199 / 8446031199',
  officeEmail: 'office.kjcoemr@kjei.edu.in',
  website: 'www.kjei.edu.in/kjcoemr',
  affiliatedTo: 'Savitribai Phule Pune University',
  approvedBy: 'AICTE & DTE, Govt. of Maharashtra',
  campusName: 'Trinity Campus',
  maxBookingDurationHours: 4,
  advanceBookingDays: 14,
  bookingCancellationHours: 2,
};

const ADMIN_USER = {
  name: 'Dr. Suhas S. Khot',
  email: 'principal.kjcoemr@kjei.edu.in',
  password: 'Admin@1234',
  role: 'admin',
  institutionalId: 'EN6320-ADMIN-001',
  department: 'Administration',
  designation: 'Principal',
};

const FACULTY = [
  {
    name: 'Dr. Nikita J. Kulkarni',
    email: 'nikita.kulkarni@kjei.edu.in',
    password: 'Faculty@1234',
    role: 'faculty',
    institutionalId: 'EN6320-COMP-F001',
    department: 'Computer Engineering',
    designation: 'HoD, Computer Engineering',
  },
  {
    name: 'Dr. Atul B. Pujari',
    email: 'atul.pujari@kjei.edu.in',
    password: 'Faculty@1234',
    role: 'faculty',
    institutionalId: 'EN6320-CIVIL-F001',
    department: 'Civil Engineering',
    designation: 'HoD, Civil Engineering',
  },
  {
    name: 'Prof. Mohit Kumar Shakya',
    email: 'mohit.shakya@kjei.edu.in',
    password: 'Faculty@1234',
    role: 'faculty',
    institutionalId: 'EN6320-ELEC-F001',
    department: 'Electrical Engineering',
    designation: 'I/C HoD, Electrical Engineering',
  },
  {
    name: 'Dr. Pramod U. Chavan',
    email: 'pramod.chavan@kjei.edu.in',
    password: 'Faculty@1234',
    role: 'faculty',
    institutionalId: 'EN6320-ETC-F001',
    department: 'Electronics & Telecommunication',
    designation: 'HoD, E&TC Engineering',
  },
  {
    name: 'Prof. Gayatri S. Patil',
    email: 'gayatri.patil@kjei.edu.in',
    password: 'Faculty@1234',
    role: 'faculty',
    institutionalId: 'EN6320-MECH-F001',
    department: 'Mechanical Engineering',
    designation: 'HoD, Mechanical Engineering',
  },
  {
    name: 'Dr. Sunita Deshmukh',
    email: 'sunita.deshmukh@kjei.edu.in',
    password: 'Faculty@1234',
    role: 'faculty',
    institutionalId: 'EN6320-VLSI-F001',
    department: 'Electronics Engineering (VLSI)',
    designation: 'HoD, Electronics Engineering (VLSI)',
  },
  {
    name: 'Dr. Neha S. Shahare',
    email: 'neha.shahare@kjei.edu.in',
    password: 'Faculty@1234',
    role: 'faculty',
    institutionalId: 'EN6320-ACT-F001',
    department: 'Electronics & Communication (ACT)',
    designation: 'HoD, Electronics & Communication (ACT)',
  },
  {
    name: 'Dr. Prajakta Deshmukh',
    email: 'prajakta.deshmukh@kjei.edu.in',
    password: 'Faculty@1234',
    role: 'faculty',
    institutionalId: 'EN6320-ES-F001',
    department: 'Engineering Science',
    designation: 'First Year Coordinator',
  },
];

const MAINTENANCE = [
  {
    name: 'Mr. Rajesh Pawar',
    email: 'rajesh.pawar.maint@kjei.edu.in',
    password: 'Maint@1234',
    role: 'maintenance',
    institutionalId: 'EN6320-MAINT-001',
    department: 'Campus Maintenance',
    designation: 'Electrical Maintenance Supervisor',
  },
  {
    name: 'Mr. Suresh Kamble',
    email: 'suresh.kamble.maint@kjei.edu.in',
    password: 'Maint@1234',
    role: 'maintenance',
    institutionalId: 'EN6320-MAINT-002',
    department: 'Campus Maintenance',
    designation: 'IT Infrastructure Technician',
  },
  {
    name: 'Mr. Dnyaneshwar Jagtap',
    email: 'dnyaneshwar.jagtap.maint@kjei.edu.in',
    password: 'Maint@1234',
    role: 'maintenance',
    institutionalId: 'EN6320-MAINT-003',
    department: 'Campus Maintenance',
    designation: 'Civil & Plumbing Technician',
  },
  {
    name: 'Mr. Santosh Mane',
    email: 'santosh.mane.maint@kjei.edu.in',
    password: 'Maint@1234',
    role: 'maintenance',
    institutionalId: 'EN6320-MAINT-004',
    department: 'Campus Maintenance',
    designation: 'HVAC & Facilities Technician',
  },
];

const STUDENTS = [
  {
    name: 'Ms. Sargam Puram',
    email: 'sargam.puram@student.kjei.edu.in',
    password: 'Student@1234',
    role: 'student',
    institutionalId: 'EN6320-COMP-S001',
    department: 'Computer Engineering',
    year: 'Third Year',
  },
  {
    name: 'Mr. Om Rakibe',
    email: 'om.rakibe@student.kjei.edu.in',
    password: 'Student@1234',
    role: 'student',
    institutionalId: 'EN6320-COMP-S002',
    department: 'Computer Engineering',
    year: 'Third Year',
  },
  {
    name: 'Mr. Shubham Badlani',
    email: 'shubham.badlani@student.kjei.edu.in',
    password: 'Student@1234',
    role: 'student',
    institutionalId: 'EN6320-VLSI-S001',
    department: 'Electronics Engineering (VLSI)',
    year: 'First Year',
  },
  {
    name: 'Mr. Saiesh Sasane',
    email: 'saiesh.sasane@student.kjei.edu.in',
    password: 'Student@1234',
    role: 'student',
    institutionalId: 'EN6320-ACT-S001',
    department: 'Electronics & Communication (ACT)',
    year: 'Second Year',
  },
  {
    name: 'Ms. Vrushali Nagavade',
    email: 'vrushali.nagavade@student.kjei.edu.in',
    password: 'Student@1234',
    role: 'student',
    institutionalId: 'EN6320-ES-S001',
    department: 'Engineering Science',
    year: 'First Year',
  },
  {
    name: 'Mr. Udaysingh Bhosale',
    email: 'udaysingh.bhosale@student.kjei.edu.in',
    password: 'Student@1234',
    role: 'student',
    institutionalId: 'EN6320-MECH-S001',
    department: 'Mechanical Engineering',
    year: 'Second Year',
  },
  {
    name: 'Mr. Atharv Shete',
    email: 'atharv.shete@student.kjei.edu.in',
    password: 'Student@1234',
    role: 'student',
    institutionalId: 'EN6320-ACT-S002',
    department: 'Electronics & Communication (ACT)',
    year: 'Second Year',
  },
  {
    name: 'Mr. Pravin Mote',
    email: 'pravin.mote@student.kjei.edu.in',
    password: 'Student@1234',
    role: 'student',
    institutionalId: 'EN6320-ES-S002',
    department: 'Engineering Science',
    year: 'First Year',
  },
];

const RESOURCES = [
  {
    name: 'CR-101 - Computer Engineering Classroom',
    type: 'classroom',
    building: 'Trinity Campus - Block A',
    floor: 'First Floor',
    capacity: 60,
    description: 'Standard classroom for Computer Engineering lectures',
    amenities: ['Projector', 'Whiteboard', 'AC', 'WiFi'],
    status: 'available',
    deptKey: 'Computer Engineering',
  },
  {
    name: 'CR-201 - Civil Engineering Classroom',
    type: 'classroom',
    building: 'Trinity Campus - Block B',
    floor: 'Second Floor',
    capacity: 60,
    description: 'Standard classroom for Civil Engineering lectures',
    amenities: ['Projector', 'Whiteboard', 'AC'],
    status: 'available',
    deptKey: 'Civil Engineering',
  },
  {
    name: 'CR-301 - Mechanical Engineering Classroom',
    type: 'classroom',
    building: 'Trinity Campus - Block C',
    floor: 'Third Floor',
    capacity: 90,
    description: 'Large classroom for Mechanical Engineering with drawing boards',
    amenities: ['Projector', 'Whiteboard', 'Drawing Boards', 'AC'],
    status: 'available',
    deptKey: 'Mechanical Engineering',
  },
  {
    name: 'CR-401 - Electrical Engineering Classroom',
    type: 'classroom',
    building: 'Trinity Campus - Block A',
    floor: 'Fourth Floor',
    capacity: 60,
    description: 'Classroom for Electrical Engineering department',
    amenities: ['Projector', 'Whiteboard', 'AC', 'WiFi'],
    status: 'available',
    deptKey: 'Electrical Engineering',
  },
  {
    name: 'CR-501 - First Year Classroom',
    type: 'classroom',
    building: 'Trinity Campus - Block D',
    floor: 'Ground Floor',
    capacity: 60,
    description: 'General classroom for First Year Engineering students',
    amenities: ['Projector', 'Whiteboard', 'AC'],
    status: 'available',
    deptKey: 'Engineering Science',
  },
  {
    name: 'Computer Lab - A Wing (180 Systems)',
    type: 'laboratory',
    building: 'Trinity Campus - Block A',
    floor: 'Second Floor',
    capacity: 180,
    description:
      'State-of-the-art computer lab with 1:1 student-to-computer ratio, 24x7 internet connectivity',
    amenities: ['180 Computers', '24x7 Internet', 'AC', 'Projector', 'WiFi', 'UPS Backup'],
    status: 'available',
    deptKey: 'Computer Engineering',
  },
  {
    name: 'Dr. APJ Abdul Kalam AI Centre of Excellence',
    type: 'laboratory',
    building: 'Trinity Campus - Block A',
    floor: 'Third Floor',
    capacity: 24,
    description:
      'Dedicated AI lab with Intel i7 12th Gen, 16GB RAM, NVIDIA RTX 3050T 4GB. Established on 15th October 2022.',
    amenities: ['24 High-End Systems', 'NVIDIA RTX 3050T', 'AWS Cloud Access', 'MATLAB 2024b', 'AC', 'WiFi'],
    status: 'available',
    deptKey: 'Computer Engineering',
  },
  {
    name: 'EV & Startup Lab (Centre of Excellence)',
    type: 'laboratory',
    building: 'Trinity Campus - Block B',
    floor: 'Ground Floor',
    capacity: 30,
    description:
      'Electric Vehicle and Startup lab established on 15th August 2023. Hardware and software EV projects.',
    amenities: ['EV Hardware', 'Workbenches', 'Power Tools', 'AC', 'WiFi', '3D Printer'],
    status: 'available',
    deptKey: 'Computer Engineering',
  },
  {
    name: 'VLSI Design Lab',
    type: 'laboratory',
    building: 'Trinity Campus - Block C',
    floor: 'First Floor',
    capacity: 30,
    description: 'VLSI Design and Technology lab for chip design, fabrication and testing projects',
    amenities: ['VLSI Software', 'Simulation Tools', 'AC', 'WiFi', 'Projector'],
    status: 'available',
    deptKey: 'Electronics Engineering (VLSI)',
  },
  {
    name: 'E&TC Embedded Systems & RTOS Lab',
    type: 'laboratory',
    building: 'Trinity Campus - Block B',
    floor: 'Second Floor',
    capacity: 30,
    description: 'In-house developed sensors lab for Automation, Embedded Systems and RTOS',
    amenities: ['Microcontrollers', 'Sensors Kit', 'Oscilloscopes', 'AC', 'WiFi'],
    status: 'available',
    deptKey: 'Electronics & Telecommunication',
  },
  {
    name: 'Civil Engineering UTM Lab',
    type: 'laboratory',
    building: 'Trinity Campus - Block D',
    floor: 'Ground Floor',
    capacity: 20,
    description: 'Civil Engineering materials testing lab with Universal Testing Machine (UTM) for consultancy',
    amenities: ['Universal Testing Machine', 'Material Testing Equipment', 'AC'],
    status: 'available',
    deptKey: 'Civil Engineering',
  },
  {
    name: 'Mechanical CAD/CAM Lab',
    type: 'laboratory',
    building: 'Trinity Campus - Block C',
    floor: 'Second Floor',
    capacity: 40,
    description: 'CAD/CAM lab with high-end software for Design, Automation and Mechatronics',
    amenities: ['CAD/CAM Software', 'High-End PCs', 'AC', 'Projector', 'WiFi'],
    status: 'available',
    deptKey: 'Mechanical Engineering',
  },
  {
    name: 'Electrical Engineering Power Systems Lab',
    type: 'laboratory',
    building: 'Trinity Campus - Block A',
    floor: 'Third Floor',
    capacity: 30,
    description:
      'Power systems lab covering Renewable Energy, EV and AI-ML applications in Electrical Systems',
    amenities: ['Power Equipment', 'Simulation Software', 'AC', 'WiFi'],
    status: 'under_maintenance',
    deptKey: 'Electrical Engineering',
  },
  {
    name: 'Mechanical Seminar Hall',
    type: 'conference_room',
    building: 'Trinity Campus - Block C',
    floor: 'Third Floor',
    capacity: 100,
    description: 'Large seminar hall used for workshops, STTPs and department events',
    amenities: ['Projector', 'Sound System', 'AC', 'WiFi', 'Podium', 'Whiteboard'],
    status: 'available',
    deptKey: 'Mechanical Engineering',
  },
  {
    name: 'Computer Department Seminar Hall',
    type: 'conference_room',
    building: 'Trinity Campus - Block A',
    floor: 'Fourth Floor',
    capacity: 80,
    description: 'Seminar hall for computer department events, hackathons and technical symposiums',
    amenities: ['Projector', 'Sound System', 'AC', 'WiFi', 'Live Streaming Setup'],
    status: 'available',
    deptKey: 'Computer Engineering',
  },
  {
    name: "Principal's Conference Room",
    type: 'conference_room',
    building: 'Trinity Campus - Administrative Block',
    floor: 'Ground Floor',
    capacity: 20,
    description: 'Conference room for meetings, MoU signings and administrative discussions',
    amenities: ['Smart TV', 'Video Conferencing', 'AC', 'WiFi', 'Whiteboard'],
    status: 'available',
    deptKey: 'Administration',
  },
  {
    name: 'IQAC Meeting Room',
    type: 'conference_room',
    building: 'Trinity Campus - Administrative Block',
    floor: 'First Floor',
    capacity: 15,
    description: 'Internal Quality Assurance Cell meeting room',
    amenities: ['Projector', 'AC', 'WiFi', 'Whiteboard'],
    status: 'available',
    deptKey: 'Administration',
  },
  {
    name: 'Olympic Size Swimming Pool',
    type: 'sports_facility',
    building: 'Trinity Campus - Sports Complex',
    floor: 'Ground Level',
    capacity: 50,
    description: 'Olympic size swimming pool available for students and staff',
    amenities: ['Changing Rooms', 'Lifeguard', 'Shower Facility'],
    status: 'available',
    deptKey: 'Administration',
  },
  {
    name: 'Football Ground',
    type: 'sports_facility',
    building: 'Trinity Campus - Maidan',
    floor: 'Ground Level',
    capacity: 100,
    description: 'Full-size football ground (Maidan) for matches and practice',
    amenities: ['Floodlights', 'Changing Rooms', 'Spectator Seating'],
    status: 'available',
    deptKey: 'Administration',
  },
  {
    name: 'Indoor Sports Hall',
    type: 'sports_facility',
    building: 'Trinity Campus - Sports Block',
    floor: 'Ground Floor',
    capacity: 60,
    description: 'Indoor hall for Table Tennis, Kho-Kho, Kabaddi and other indoor sports',
    amenities: ['Table Tennis Tables', 'AC', 'Changing Rooms'],
    status: 'available',
    deptKey: 'Administration',
  },
];

/** Map shorthand / brochure names → exact resource name in DB */
const RESOURCE_ALIASES = {
  'Computer Lab - A Wing': 'Computer Lab - A Wing (180 Systems)',
  'Computer Lab - A Wing (180 Systems)': 'Computer Lab - A Wing (180 Systems)',
};

function resolveResourceName(name) {
  return RESOURCE_ALIASES[name] || name;
}

async function seed() {
  let step = 'init';
  try {
    step = 'connect';
    await connectDB();

    step = 'wipe';
    await wipeAll(step);

    step = 'users';
    const adminHash = await hash(ADMIN_USER.password);
    const admin = await User.create({
      ...ADMIN_USER,
      password: adminHash,
    });

    const facultyUsers = [];
    for (const f of FACULTY) {
      facultyUsers.push(
        await User.create({
          ...f,
          password: await hash(f.password),
        })
      );
    }

    const maintUsers = [];
    for (const m of MAINTENANCE) {
      maintUsers.push(
        await User.create({
          ...m,
          password: await hash(m.password),
        })
      );
    }

    const studentUsers = [];
    for (const s of STUDENTS) {
      studentUsers.push(
        await User.create({
          ...s,
          password: await hash(s.password),
        })
      );
    }

    const byEmail = (email) =>
      [admin, ...facultyUsers, ...maintUsers, ...studentUsers].find((u) => u.email === email.toLowerCase());

    const facultyByDept = {};
    for (const f of facultyUsers) {
      facultyByDept[f.department] = f._id;
    }

    step = 'systemSettings';
    await SystemSettings.create({
      ...SETTINGS_DOC,
      maintenanceNotificationEmails: [SETTINGS_DOC.officeEmail],
      updatedBy: admin._id,
    });

    step = 'resources';
    const adminId = admin._id;
    const resourceDocs = [];
    for (const r of RESOURCES) {
      const { deptKey, ...rest } = r;
      const managedBy =
        deptKey === 'Administration'
          ? adminId
          : facultyByDept[deptKey] || adminId;
      resourceDocs.push(
        await Resource.create({
          ...rest,
          images: [],
          managedBy,
        })
      );
    }

    const resourceByName = {};
    for (const res of resourceDocs) {
      resourceByName[res.name] = res;
    }

    function getResource(name) {
      const resolved = resolveResourceName(name);
      const doc = resourceByName[resolved];
      if (!doc) throw new Error(`Resource not found: ${name} → ${resolved}`);
      return doc;
    }

    step = 'bookings';
    const today = dayStart(0);
    const tomorrow = dayStart(1);
    const d2 = dayStart(2);
    const d3 = dayStart(3);
    const d4 = dayStart(4);
    const d5 = dayStart(5);
    const yesterday = dayStart(-1);

    const bookingSpecs = [
      {
        resourceName: 'Computer Lab - A Wing (180 Systems)',
        bookedByEmail: 'nikita.kulkarni@kjei.edu.in',
        title: 'Machine Learning Practical Session - TE Computer',
        date: today,
        startTime: '09:00',
        endTime: '11:00',
        attendees: 60,
        status: 'confirmed',
        notes: 'AWS Cloud Foundation hands-on session',
      },
      {
        resourceName: 'Dr. APJ Abdul Kalam AI Centre of Excellence',
        bookedByEmail: 'sargam.puram@student.kjei.edu.in',
        title: 'SheInspires Hackathon Preparation',
        date: today,
        startTime: '14:00',
        endTime: '17:00',
        attendees: 10,
        status: 'confirmed',
        notes: 'Team practice for upcoming hackathon',
      },
      {
        resourceName: 'Mechanical Seminar Hall',
        bookedByEmail: 'gayatri.patil@kjei.edu.in',
        title: 'ISTE STTP - Advanced Materials Workshop',
        date: tomorrow,
        startTime: '10:00',
        endTime: '13:00',
        attendees: 80,
        status: 'confirmed',
        notes: 'One-week ISTE approved STTP on Recent Developments in Advanced Materials',
      },
      {
        resourceName: 'Civil Engineering UTM Lab',
        bookedByEmail: 'atul.pujari@kjei.edu.in',
        title: 'UTM Consultancy Testing Session',
        date: tomorrow,
        startTime: '11:00',
        endTime: '13:00',
        attendees: 10,
        status: 'confirmed',
        notes: 'External consultancy material testing',
      },
      {
        resourceName: 'EV & Startup Lab (Centre of Excellence)',
        bookedByEmail: 'nikita.kulkarni@kjei.edu.in',
        title: 'Electric Vehicle Project Review',
        date: d2,
        startTime: '14:00',
        endTime: '16:00',
        attendees: 15,
        status: 'confirmed',
        notes: 'Review of ongoing EV hardware projects',
      },
      {
        resourceName: 'Computer Department Seminar Hall',
        bookedByEmail: 'prajakta.deshmukh@kjei.edu.in',
        title: 'First Year Project Exhibition',
        date: d3,
        startTime: '09:00',
        endTime: '17:00',
        attendees: 75,
        status: 'confirmed',
        notes: 'Annual First Year Project Exhibition - April 2025',
      },
      {
        resourceName: 'VLSI Design Lab',
        bookedByEmail: 'sunita.deshmukh@kjei.edu.in',
        title: 'Digital Circuits Lab Session - FY VLSI',
        date: yesterday,
        startTime: '10:00',
        endTime: '12:00',
        attendees: 30,
        status: 'completed',
        notes: 'Lab session based on Digital Circuits textbook',
      },
      {
        resourceName: 'E&TC Embedded Systems & RTOS Lab',
        bookedByEmail: 'pramod.chavan@kjei.edu.in',
        title: 'IETE Project Competition Preparation',
        date: yesterday,
        startTime: '14:00',
        endTime: '17:00',
        attendees: 20,
        status: 'completed',
        notes: 'Preparation for IETE National Level Project Competition 2025',
      },
      {
        resourceName: 'Football Ground',
        bookedByEmail: 'udaysingh.bhosale@student.kjei.edu.in',
        title: 'Inter-Department Football Practice',
        date: d4,
        startTime: '06:00',
        endTime: '08:00',
        attendees: 22,
        status: 'confirmed',
        notes: 'Practice for upcoming SPPU inter-zonal tournament',
      },
      {
        resourceName: "Principal's Conference Room",
        bookedByEmail: 'principal.kjcoemr@kjei.edu.in',
        title: 'MoU Signing Ceremony',
        date: d5,
        startTime: '11:00',
        endTime: '13:00',
        attendees: 15,
        status: 'confirmed',
        notes: 'MoU signing with industry partner for internship and placement',
      },
    ];

    const createdBookings = [];
    for (const spec of bookingSpecs) {
      const resDoc = getResource(spec.resourceName);
      const booker = byEmail(spec.bookedByEmail);
      const b = await Booking.create({
        resource: resDoc._id,
        bookedBy: booker._id,
        title: spec.title,
        date: spec.date,
        startTime: spec.startTime,
        endTime: spec.endTime,
        attendees: spec.attendees,
        status: spec.status,
        notes: spec.notes,
      });
      createdBookings.push(b);
    }

    const pastStart = new Date();
    pastStart.setDate(pastStart.getDate() - 30);
    const pastEnd = new Date();
    for (const b of createdBookings) {
      const ca = rndBetween(pastStart, pastEnd);
      await Booking.updateOne(
        { _id: b._id },
        { $set: { createdAt: ca, updatedAt: ca } }
      );
    }

    step = 'issues';
    const issueSpecs = [
      {
        title: 'Projector Not Working in CR-101',
        description:
          'The projector in Computer Engineering Classroom CR-101 is not displaying output. Faculty are unable to conduct lectures with presentations.',
        resourceName: 'CR-101 - Computer Engineering Classroom',
        reportedByEmail: 'nikita.kulkarni@kjei.edu.in',
        priority: 'high',
        category: 'it_equipment',
        status: 'assigned',
        assignedToName: 'Mr. Suresh Kamble',
      },
      {
        title: 'AC Unit Leaking Water - AI Lab',
        description:
          'The AC unit in Dr. APJ Abdul Kalam AI Centre of Excellence is leaking water on the floor near system #12. Risk of damage to high-end computers.',
        resourceName: 'Dr. APJ Abdul Kalam AI Centre of Excellence',
        reportedByEmail: 'sargam.puram@student.kjei.edu.in',
        priority: 'critical',
        category: 'hvac',
        status: 'in_progress',
        assignedToName: 'Mr. Santosh Mane',
      },
      {
        title: 'Power Fluctuation in Electrical Lab',
        description:
          'Frequent power fluctuations observed in the Electrical Engineering Power Systems Lab. Equipment shutting down abruptly during experiments.',
        resourceName: 'Electrical Engineering Power Systems Lab',
        reportedByEmail: 'mohit.shakya@kjei.edu.in',
        priority: 'critical',
        category: 'electrical',
        status: 'reported',
        assignedToName: null,
      },
      {
        title: 'Broken Workbench in EV Lab',
        description:
          'One of the main workbenches in the EV & Startup Lab has a broken leg and is unstable. Students working on hardware projects are at risk.',
        resourceName: 'EV & Startup Lab (Centre of Excellence)',
        reportedByEmail: 'om.rakibe@student.kjei.edu.in',
        priority: 'medium',
        category: 'furniture',
        status: 'resolved',
        assignedToName: 'Mr. Dnyaneshwar Jagtap',
        resolutionNotes: 'Workbench replaced with new one from stores',
      },
      {
        title: 'WiFi Not Working - VLSI Lab',
        description:
          'WiFi connectivity has been down in the VLSI Design Lab for the past 2 days. Students unable to access cloud-based design tools and simulation software.',
        resourceName: 'VLSI Design Lab',
        reportedByEmail: 'sunita.deshmukh@kjei.edu.in',
        priority: 'high',
        category: 'it_equipment',
        status: 'in_progress',
        assignedToName: 'Mr. Suresh Kamble',
      },
      {
        title: 'Leaking Roof in Civil UTM Lab',
        description:
          'Water seepage observed from the roof corner of Civil Engineering UTM Lab during rain. Risk of damage to expensive testing equipment.',
        resourceName: 'Civil Engineering UTM Lab',
        reportedByEmail: 'atul.pujari@kjei.edu.in',
        priority: 'high',
        category: 'structural',
        status: 'assigned',
        assignedToName: 'Mr. Dnyaneshwar Jagtap',
      },
      {
        title: 'Swimming Pool Pump Malfunction',
        description:
          'The main water circulation pump of the Olympic Swimming Pool has stopped working. Pool water is becoming stagnant.',
        resourceName: 'Olympic Size Swimming Pool',
        reportedByEmail: 'udaysingh.bhosale@student.kjei.edu.in',
        priority: 'medium',
        category: 'plumbing',
        status: 'reported',
        assignedToName: null,
      },
      {
        title: 'Sound System Failure - Mechanical Seminar Hall',
        description:
          'The microphone and speaker system in Mechanical Seminar Hall is not functioning. Upcoming STTP workshop will be affected.',
        resourceName: 'Mechanical Seminar Hall',
        reportedByEmail: 'gayatri.patil@kjei.edu.in',
        priority: 'high',
        category: 'it_equipment',
        status: 'resolved',
        assignedToName: 'Mr. Suresh Kamble',
        resolutionNotes: 'Amplifier replaced and speakers recalibrated. System tested and working.',
      },
      {
        title: 'Broken Chairs in CR-301',
        description:
          'At least 8 chairs in Mechanical Engineering Classroom CR-301 have broken backs or legs. Students are uncomfortable during long lectures.',
        resourceName: 'CR-301 - Mechanical Engineering Classroom',
        reportedByEmail: 'atharv.shete@student.kjei.edu.in',
        priority: 'low',
        category: 'furniture',
        status: 'reported',
        assignedToName: null,
      },
      {
        title: 'Network Switch Failure - Computer Lab A Wing',
        description:
          'The main network switch serving the Computer Lab A Wing has failed. Around 60 systems have lost internet connectivity affecting ongoing practical sessions.',
        resourceName: 'Computer Lab - A Wing (180 Systems)',
        reportedByEmail: 'nikita.kulkarni@kjei.edu.in',
        priority: 'critical',
        category: 'it_equipment',
        status: 'in_progress',
        assignedToName: 'Mr. Suresh Kamble',
      },
    ];

    const createdIssues = [];
    for (const spec of issueSpecs) {
      const resDoc = getResource(spec.resourceName);
      const reporter = byEmail(spec.reportedByEmail);
      let assigneeId = null;
      if (spec.assignedToName) {
        const mu = [...maintUsers].find((u) => u.name === spec.assignedToName);
        if (!mu) throw new Error(`Maintenance user not found: ${spec.assignedToName}`);
        assigneeId = mu._id;
      }

      let resolvedAt = null;
      if (spec.status === 'resolved') {
        resolvedAt = rndBetween(dayStart(-5), new Date());
      }

      const issue = await Issue.create({
        title: spec.title,
        description: spec.description,
        resource: resDoc._id,
        reportedBy: reporter._id,
        assignedTo: assigneeId,
        priority: spec.priority,
        category: spec.category,
        status: spec.status,
        photos: [],
        resolutionNotes: spec.resolutionNotes || '',
        resolvedAt,
      });
      createdIssues.push({ doc: issue, spec });
    }

    for (const { doc } of createdIssues) {
      const ca = rndCreatedInPastDays(30);
      await Issue.updateOne({ _id: doc._id }, { $set: { createdAt: ca, updatedAt: ca } });
    }

    step = 'maintenanceLogs';
    const maintByName = Object.fromEntries(maintUsers.map((u) => [u.name, u]));

    function staffId(name) {
      const u = maintByName[name];
      if (!u) throw new Error(`Missing maint staff: ${name}`);
      return u._id;
    }

    let logCount = 0;
    const weekAgo = dayStart(-7);
    const now = new Date();

    for (const { doc: issue, spec } of createdIssues) {
      const sid = spec.assignedToName ? staffId(spec.assignedToName) : null;
      const st = spec.status;

      const logs = [];
      if (st === 'assigned' && sid) {
        logs.push({
          previousStatus: 'reported',
          newStatus: 'assigned',
          notes: `Ticket triaged; assigned to ${spec.assignedToName} for on-site inspection.`,
        });
      } else if (st === 'in_progress' && sid) {
        logs.push(
          {
            previousStatus: 'reported',
            newStatus: 'assigned',
            notes: `Assigned to ${spec.assignedToName}. Parts/tools checklist prepared.`,
          },
          {
            previousStatus: 'assigned',
            newStatus: 'in_progress',
            notes: 'On-site inspection started; isolating faulty subsystem per KJCOEMR safety SOP.',
          }
        );
      } else if (st === 'resolved' && sid) {
        logs.push(
          {
            previousStatus: 'reported',
            newStatus: 'assigned',
            notes: `Assigned to ${spec.assignedToName}.`,
          },
          {
            previousStatus: 'assigned',
            newStatus: 'in_progress',
            notes: 'Fault diagnosed; procurement / repair initiated at Trinity Campus workshop.',
          },
          {
            previousStatus: 'in_progress',
            newStatus: 'resolved',
            notes: spec.resolutionNotes || 'Work verified and signed off.',
          }
        );
      }

      let t = rndBetween(weekAgo, now);
      for (const L of logs) {
        const ml = await MaintenanceLog.create({
          issue: issue._id,
          updatedBy: sid,
          previousStatus: L.previousStatus,
          newStatus: L.newStatus,
          notes: L.notes,
        });
        await MaintenanceLog.updateOne({ _id: ml._id }, { $set: { createdAt: t } });
        logCount += 1;
        t = new Date(t.getTime() + 1000 * 60 * (30 + Math.floor(Math.random() * 120)));
      }
    }

    step = 'notifications';
    let notifCount = 0;

    for (const b of createdBookings) {
      const booker = await User.findById(b.bookedBy);
      await Notification.create({
        recipient: booker._id,
        type: 'booking_confirmed',
        title: 'Booking recorded',
        message: `Your booking "${b.title}" is ${b.status}.`,
        relatedId: b._id,
        relatedModel: 'Booking',
      });
      notifCount += 1;
    }

    for (const { doc: issue, spec } of createdIssues) {
      await Notification.create({
        recipient: admin._id,
        type: 'issue_reported',
        title: 'New campus issue',
        message: `${spec.title} — reported at KJCOEMR Trinity Campus.`,
        relatedId: issue._id,
        relatedModel: 'Issue',
      });
      notifCount += 1;

      if (spec.assignedToName) {
        const sid = staffId(spec.assignedToName);
        await Notification.create({
          recipient: sid,
          type: 'issue_assigned',
          title: 'Issue assigned to you',
          message: `${spec.title}. Please attend as per maintenance roster.`,
          relatedId: issue._id,
          relatedModel: 'Issue',
        });
        notifCount += 1;
      }

      if (spec.status === 'resolved') {
        const rep = await User.findById(issue.reportedBy);
        await Notification.create({
          recipient: rep._id,
          type: 'issue_resolved',
          title: 'Issue resolved',
          message: `${spec.title} — closure notified by campus maintenance.`,
          relatedId: issue._id,
          relatedModel: 'Issue',
        });
        notifCount += 1;
      }
    }

    console.log(`
===========================================
   SCRIMS - KJCOEMR SEED COMPLETE
===========================================
✅ SystemSettings : 1 document
✅ Users          : 21 documents
   - Admins       : 1
   - Faculty      : 8
   - Maintenance  : 4
   - Students     : 8
✅ Resources      : 20 documents
✅ Bookings       : 10 documents
✅ Issues         : 10 documents
✅ MaintenanceLogs: ${logCount} documents
✅ Notifications  : ${notifCount} documents
===========================================
🔐 LOGIN CREDENTIALS:
   Admin        : principal.kjcoemr@kjei.edu.in / Admin@1234
   Faculty      : nikita.kulkarni@kjei.edu.in  / Faculty@1234
   Maintenance  : rajesh.pawar.maint@kjei.edu.in / Maint@1234
   Student      : sargam.puram@student.kjei.edu.in / Student@1234

===========================================
`);
    await mongoose.disconnect();
  } catch (err) {
    console.error(`\n[SEED FAILED at step: ${step}]`);
    console.error(err);
    try {
      await mongoose.disconnect();
    } catch {
      /* ignore */
    }
    process.exit(1);
  }
}

seed();
