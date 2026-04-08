/**
 * Seed Script — run once to populate demo data
 * Usage: cd server && node seed.js
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
dotenv.config();

const User = require('./models/User');
const Job  = require('./models/Job');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/jobportal';

async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB');

  // Clear existing
  await User.deleteMany({});
  await Job.deleteMany({});
  console.log('Cleared existing data');

  // Create users
  const hash = pw => bcrypt.hash(pw, 12);

  const admin = await User.create({
    name: 'Admin User', email: 'admin@jobboard.com',
    password: await hash('admin123'), role: 'admin',
    location: 'Chennai', bio: 'Platform administrator'
  });

  const employer1 = await User.create({
    name: 'Priya Sharma', email: 'priya@techcorp.com',
    password: await hash('employer123'), role: 'employer',
    company: 'TechCorp Solutions', location: 'Bangalore',
    bio: 'HR Head at TechCorp Solutions'
  });

  const employer2 = await User.create({
    name: 'Rajan Kumar', email: 'rajan@infosys.com',
    password: await hash('employer123'), role: 'employer',
    company: 'Infosys Ltd', location: 'Chennai',
  });

  const seeker1 = await User.create({
    name: 'Arun Krishnan', email: 'arun@gmail.com',
    password: await hash('seeker123'), role: 'seeker',
    location: 'Chennai', bio: 'Full stack developer with 2 years of experience',
    skills: ['React', 'Node.js', 'MongoDB', 'JavaScript'],
  });

  await User.create({
    name: 'Divya Nair', email: 'divya@gmail.com',
    password: await hash('seeker123'), role: 'seeker',
    location: 'Mumbai', skills: ['Python', 'Django', 'SQL', 'AWS'],
    bio: 'Backend developer looking for exciting opportunities'
  });

  console.log('Users created');

  // Create jobs
  const jobs = [
    {
      title: 'Senior React Developer',
      description: 'We are looking for an experienced React developer to join our frontend team.\n\nResponsibilities:\n- Build and maintain React applications\n- Collaborate with the design team\n- Write clean, maintainable code\n- Participate in code reviews\n\nWe offer a great work environment, competitive salary, and growth opportunities.',
      company: 'TechCorp Solutions', location: 'Bangalore',
      salary: 120000, salaryType: 'monthly', type: 'full-time',
      experience: '3-5 years', skills: ['React', 'TypeScript', 'Redux', 'Git'],
      openings: 2, education: 'B.Tech / MCA or equivalent',
      postedBy: employer1._id, status: 'active',
      deadline: new Date(Date.now() + 30 * 86400000),
    },
    {
      title: 'Node.js Backend Developer',
      description: 'Join our backend team to build scalable APIs and microservices.\n\nYou will work on:\n- RESTful API development\n- Database design with MongoDB and PostgreSQL\n- Performance optimization\n- CI/CD pipelines\n\nRemote-friendly team with flexible hours.',
      company: 'TechCorp Solutions', location: 'Remote',
      salary: 100000, salaryType: 'monthly', type: 'remote',
      experience: '1-3 years', skills: ['Node.js', 'Express', 'MongoDB', 'Docker'],
      openings: 3, postedBy: employer1._id, status: 'active',
      deadline: new Date(Date.now() + 45 * 86400000),
    },
    {
      title: 'Full Stack Developer (MERN)',
      description: 'Infosys is hiring full stack developers for our digital transformation projects.\n\nKey Skills Required:\n- Strong JavaScript proficiency\n- React for frontend, Node.js for backend\n- MongoDB / MySQL database knowledge\n- REST API development\n\nGood communication skills and team spirit a must.',
      company: 'Infosys Ltd', location: 'Chennai',
      salary: 85000, salaryType: 'monthly', type: 'full-time',
      experience: '1-3 years', skills: ['React', 'Node.js', 'MongoDB', 'MySQL', 'JavaScript'],
      openings: 5, postedBy: employer2._id, status: 'active',
      deadline: new Date(Date.now() + 20 * 86400000),
    },
    {
      title: 'UI/UX Designer',
      description: 'Looking for a creative UI/UX designer to craft beautiful user experiences.\n\nYou should have:\n- Strong portfolio of web/mobile designs\n- Proficiency in Figma / Adobe XD\n- Understanding of user research and usability\n- HTML/CSS knowledge is a plus',
      company: 'TechCorp Solutions', location: 'Bangalore',
      salary: 70000, salaryType: 'monthly', type: 'full-time',
      experience: '1-3 years', skills: ['Figma', 'Adobe XD', 'CSS', 'Prototyping'],
      openings: 1, postedBy: employer1._id, status: 'active',
    },
    {
      title: 'Python Developer Intern',
      description: 'Great opportunity for freshers to kickstart their career in Python development.\n\nYou will learn:\n- Building REST APIs with Django/FastAPI\n- Working with databases\n- Real project experience\n- Mentorship from senior developers\n\nStipend: ₹15,000/month. Full-time offer on successful completion.',
      company: 'Infosys Ltd', location: 'Hyderabad',
      salary: 15000, salaryType: 'monthly', type: 'internship',
      experience: 'fresher', skills: ['Python', 'Django', 'SQL', 'Git'],
      openings: 4, postedBy: employer2._id, status: 'active',
      deadline: new Date(Date.now() + 15 * 86400000),
    },
    {
      title: 'DevOps Engineer',
      description: 'We need a skilled DevOps engineer to strengthen our infrastructure and deployment pipelines.\n\nResponsibilities:\n- Manage AWS/Azure cloud infrastructure\n- Set up and maintain CI/CD pipelines\n- Container orchestration with Kubernetes\n- Monitor system health and performance',
      company: 'Infosys Ltd', location: 'Pune',
      salary: 150000, salaryType: 'monthly', type: 'full-time',
      experience: '5+ years', skills: ['AWS', 'Docker', 'Kubernetes', 'Jenkins', 'Terraform'],
      openings: 2, postedBy: employer2._id, status: 'active',
    },
  ];

  const createdJobs = await Job.insertMany(jobs);
  console.log(`${createdJobs.length} jobs created`);

  console.log('\n Seed complete! Demo credentials:');
  console.log('  Admin    → admin@jobboard.com / admin123');
  console.log('  Employer → priya@techcorp.com / employer123');
  console.log('  Seeker   → arun@gmail.com / seeker123');

  await mongoose.disconnect();
}

seed().catch(err => { console.error(err); process.exit(1); });
