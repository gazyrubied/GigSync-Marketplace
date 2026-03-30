// import { db } from "../config/firebase";
// import { collection, addDoc } from "firebase/firestore";
// import { faker } from "@faker-js/faker";

// export const seedGigs = async (count = 20) => {
//   const genres = ["Rock", "Jazz", "Hip Hop", "Country", "Metal", "Acoustic"];
//   const venues = ["The Tin Roof", "New Brookland Tavern", "The Senate", "Art’s Bar", "The Whig"];

//   console.log(`Starting to seed ${count} gigs...`);

//   for (let i = 0; i < count; i++) {
//     try {
//       await addDoc(collection(db, "gigs"), {
//         title: `${faker.music.genre()} Night: ${faker.commerce.productAdjective()} Performance`,
//         venue: faker.helpers.arrayElement(venues),
//         venueUid: "placeholder-id-123", 
//         pay: faker.number.int({ min: 50, max: 800 }),
//         date: faker.date.future(),
//         startTime: "20:00",
//         endTime: "23:00",
//         targetGenre: faker.helpers.arrayElement(genres),
//         description: faker.lorem.paragraph(),
//         createdAt: new Date(),
//       });
//     } catch (e) {
//       console.error("Error adding document: ", e);
//     }
//   }

//   console.log("Seeding complete!");
// };