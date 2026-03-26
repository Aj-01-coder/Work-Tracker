import axios from 'axios';

const BASE = `${import.meta.env.VITE_API_URL || ''}/api/work-entries`;

// Fetch all entries from MongoDB
export const getEntries = () => axios.get(BASE);

// Save a new entry to MongoDB
export const createEntry = (data) => axios.post(BASE, data);

// Delete an entry from MongoDB by ID
export const deleteEntry = (id) => axios.delete(`${BASE}/${id}`);