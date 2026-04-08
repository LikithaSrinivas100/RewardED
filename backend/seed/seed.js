require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const User = require('../models/User');
const Event = require('../models/Event');
const Offer = require('../models/Offer');
const Transaction = require('../models/Transaction');
const Redemption = require('../models/Redemption');

const connectDB = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('MongoDB connected for seeding...');
};

const seed = async () => {
  await connectDB();

  // Clear existing data
  await User.deleteMany({});
  await Event.deleteMany({});
  await Offer.deleteMany({});
  await Transaction.deleteMany({});
  await Redemption.deleteMany({});
  console.log('Cleared existing data');

  // Create admin — let User model's pre-save hook hash the password
  const admin = await User.create({
    name: 'Admin',
    email: 'admin@college.com',
    password: 'DevDemo@2026!',
    role: 'admin'
  });
  console.log('Admin created: admin@college.com');

  // Create events FIRST so we can use them for transactions
  const eventData = [
    { title: 'Blood Donation Camp', description: 'Donate blood and earn points', pointsValue: 50 },
    { title: 'Tech Workshop', description: 'Attend a technical skills workshop', pointsValue: 80 },
    { title: 'Cultural Fest', description: 'Participate in cultural activities', pointsValue: 60 },
    { title: 'Volunteer Day', description: 'Community volunteering event', pointsValue: 100 }
  ];

  const events = [];
  for (const ed of eventData) {
    const e = await Event.create(ed);
    events.push(e);
  }
  console.log('Events created: 4 events');

  // Create students with varied points and matching transactions
  const studentData = [
    { name: 'Student One', email: 'student1@college.com', points: 0 },
    { name: 'Student Two', email: 'student2@college.com', points: 50 },
    { name: 'Student Three', email: 'student3@college.com', points: 120 },
    { name: 'Student Four', email: 'student4@college.com', points: 280 },
    { name: 'Student Five', email: 'student5@college.com', points: 450 }
  ];

  const students = [];
  for (let i = 0; i < studentData.length; i++) {
    const sd = studentData[i];
    const s = await User.create({
      name: sd.name,
      email: sd.email,
      password: 'DevDemo@2026!',
      role: 'student',
      totalPoints: sd.points
    });
    students.push(s);

    // Create dummy transactions to equal their points
    if (sd.points > 0) {
      if (sd.points <= 100) {
         await Transaction.create({ student: s._id, event: events[0]._id, pointsEarned: sd.points, awardedBy: admin._id });
      } else {
         const half = Math.floor(sd.points / 2);
         await Transaction.create({ student: s._id, event: events[1]._id, pointsEarned: half, awardedBy: admin._id });
         await Transaction.create({ student: s._id, event: events[3]._id, pointsEarned: sd.points - half, awardedBy: admin._id });
      }
    }
    console.log(`Student created: ${sd.email} (${sd.points} pts)`);
  }

  // Create vendors
  const canteen = await User.create({
    name: 'Canteen Vendor',
    email: 'canteen@college.com',
    password: 'DevDemo@2026!',
    role: 'vendor',
    isApproved: true
  });

  const stationery = await User.create({
    name: 'Stationery Shop',
    email: 'stationery@college.com',
    password: 'DevDemo@2026!',
    role: 'vendor',
    isApproved: true
  });

  const coffeeHouse = await User.create({
    name: 'Campus Coffee House',
    email: 'coffee@college.com',
    password: 'DevDemo@2026!',
    role: 'vendor',
    isApproved: true
  });

  const printingKiosk = await User.create({
    name: 'Library Print Kiosk',
    email: 'print@college.com',
    password: 'DevDemo@2026!',
    role: 'vendor',
    isApproved: true
  });

  console.log('Vendors created: canteen, stationery, coffee house, print kiosk');

  // Events have been successfully created earlier in the script!

  // Create offers
  const offerData = [
    { title: 'Free Samosa', description: '1 free samosa with any beverage', pointsRequired: 30, discount: '1 free samosa', vendor: canteen._id },
    { title: 'Meal Discount', description: 'Get 20% off on a full meal', pointsRequired: 100, discount: '20% off on full meal', vendor: canteen._id },
    { title: 'Pen Set', description: 'Premium pen set worth Rs.40', pointsRequired: 80, discount: 'Free pen set worth Rs.40', vendor: stationery._id },
    { title: 'Notebook', description: 'Free A4 notebook', pointsRequired: 150, discount: 'Free A4 notebook', vendor: stationery._id },
    { title: 'Cold Drink', description: '1 free cold drink of your choice', pointsRequired: 50, discount: '1 free cold drink', vendor: canteen._id },
    { title: 'Iced Latte', description: 'Free Iced Hazelnut Latte', pointsRequired: 120, discount: 'Free Iced Latte', vendor: coffeeHouse._id },
    { title: 'Coffee Upgrade', description: 'Upgrade to a large size coffee for free', pointsRequired: 40, discount: 'Large Size Upgrade', vendor: coffeeHouse._id },
    { title: 'Color Printouts', description: 'Up to 20 pages colored printout', pointsRequired: 60, discount: '20 Pages Print Free', vendor: printingKiosk._id },
    { title: 'Spiral Binding', description: 'Free spiral binding for your project report', pointsRequired: 90, discount: 'Free Binding', vendor: printingKiosk._id }
  ];

  for (const od of offerData) {
    await Offer.create(od);
  }
  console.log('Offers created: 9 offers');

  console.log('\n✅ Database seeded successfully!');
  console.log('\nTest Accounts:');
  console.log('  Admin:   admin@college.com / DevDemo@2026!');
  console.log('  Student1: student1@college.com / DevDemo@2026! (0 pts)');
  console.log('  Student2: student2@college.com / DevDemo@2026! (50 pts)');
  console.log('  Student3: student3@college.com / DevDemo@2026! (120 pts)');
  console.log('  Student4: student4@college.com / DevDemo@2026! (280 pts)');
  console.log('  Student5: student5@college.com / DevDemo@2026! (450 pts)');
  console.log('  Vendor1: canteen@college.com / DevDemo@2026!');
  console.log('  Vendor2: stationery@college.com / DevDemo@2026!');

  mongoose.disconnect();
  process.exit(0);
};

seed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
