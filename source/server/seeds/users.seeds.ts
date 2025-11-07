import { config } from "dotenv";
import { connect } from "../config/database";
import User from "../api/v1/models/user.model";

config();

const seedUsers = [
  // Female Users
  {
    email: "emma.thompson@example.com",
    username: "Emma",
    password: "123456",
  },
  {
    email: "olivia.miller@example.com",
    username: "Olivia",
    password: "123456",
  },
  {
    email: "sophia.davis@example.com",
    username: "Sophia",
    password: "123456",
  },
  {
    email: "ava.wilson@example.com",
    username: "Ava",
    password: "123456",
  },
  {
    email: "isabella.brown@example.com",
    username: "Isabella",
    password: "123456",
  },
  {
    email: "mia.johnson@example.com",
    username: "Mia",
    password: "123456",
  },
  {
    email: "charlotte.williams@example.com",
    username: "Charlotte",
    password: "123456",
  },
  {
    email: "amelia.garcia@example.com",
    username: "Amelia",
    password: "123456",
  },

  // Male Users
  {
    email: "james.anderson@example.com",
    username: "James",
    password: "123456",
  },
  {
    email: "william.clark@example.com",
    username: "William",
    password: "123456",
  },
  {
    email: "benjamin.taylor@example.com",
    username: "Benjamin",
    password: "123456",
  },
  {
    email: "lucas.moore@example.com",
    username: "Lucas",
    password: "123456",
  },
  {
    email: "henry.jackson@example.com",
    username: "Henry",
    password: "123456",
  },
  {
    email: "alexander.martin@example.com",
    username: "Alexander",
    password: "123456",
  },
  {
    email: "daniel.rodriguez@example.com",
    username: "Daniel",
    password: "123456",
  },
];

export const seedDatabase = async () => {
  try {
    await connect();

    await User.insertMany(seedUsers);
    console.log("Database seeded successfully");
  } catch (error) {
    console.error("Error seeding database:", error);
  }
};

// Call the function
seedDatabase();
