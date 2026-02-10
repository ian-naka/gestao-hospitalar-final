import axios from 'axios';

export default axios.create({
  // Ajuste a porta se seu backend não for 5000
  baseURL: 'http://localhost:3000', 
});