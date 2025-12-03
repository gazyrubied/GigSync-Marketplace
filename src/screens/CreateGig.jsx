import { useState } from 'react';
import { db } from '../config/firebase'; 
import { collection, addDoc } from 'firebase/firestore'; 
import { useNavigate } from 'react-router-dom'; 

function CreateGig() {
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    title: '',
    venue: '',
    pay: '',
    date: ''

  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); 

    try {
      await addDoc(collection(db, "gigs"), {
        title: formData.title,
        venue: formData.venue,
        pay: Number(formData.pay), 
        date: formData.date
      });

      alert("Added Gig"); 
      navigate('/dashboard'); 

    } catch (error) {
      console.error("Error:", error);
      alert("Error adding gig.");
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 p-6 bg-gray-800 rounded-lg shadow-lg text-white">
      <h2 className="text-2xl font-bold mb-6">Post Gig</h2>
      
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        
        <input 
          type="text" 
          name="title" 
          placeholder="Event Title" 
          onChange={handleChange}
          className="p-3 rounded bg-gray-700 border border-gray-600 focus:outline-none focus:border-blue-500"
          required
        />

        <input 
          type="text" 
          name="venue" 
          placeholder="Venue Name" 
          onChange={handleChange}
          className="p-3 rounded bg-gray-700 border border-gray-600 focus:outline-none focus:border-blue-500"
          required
        />

        <input 
          type="number" 
          name="pay" 
          placeholder="Pay ($)" 
          onChange={handleChange}
          className="p-3 rounded bg-gray-700 border border-gray-600 focus:outline-none focus:border-blue-500"
          required
        />

        <input 
          type="date" 
          name="date" 
          onChange={handleChange}
          className="p-3 rounded bg-gray-700 border border-gray-600 focus:outline-none focus:border-blue-500"
          required
        />

        <button 
          type="Submit" 
          className="bg-green-600 rounded-full hover:bg-purple-700 py-1kjljklk"
        >
          Submit Gig
        </button>

      </form>
    </div>
  );
}

export default CreateGig;