import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const eventsAPI = {
  getAll: async (search = '', skip = 0, limit = 100) => {
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    params.append('skip', skip);
    params.append('limit', limit);
    
    const response = await axios.get(`${API}/events?${params.toString()}`);
    return response.data;
  },

  getById: async (id) => {
    const response = await axios.get(`${API}/events/${id}`);
    return response.data;
  },

  create: async (eventData) => {
    const response = await axios.post(
      `${API}/events`,
      eventData,
      { headers: getAuthHeaders() }
    );
    return response.data;
  },

  update: async (id, eventData) => {
    const response = await axios.put(
      `${API}/events/${id}`,
      eventData,
      { headers: getAuthHeaders() }
    );
    return response.data;
  },

  delete: async (id) => {
    const response = await axios.delete(
      `${API}/events/${id}`,
      { headers: getAuthHeaders() }
    );
    return response.data;
  }
};

export const registrationsAPI = {
  register: async (eventId) => {
    const response = await axios.post(
      `${API}/registrations`,
      { event_id: eventId },
      { headers: getAuthHeaders() }
    );
    return response.data;
  },

  getUserRegistrations: async (userId) => {
    const response = await axios.get(
      `${API}/registrations/user/${userId}`,
      { headers: getAuthHeaders() }
    );
    return response.data;
  },

  cancel: async (registrationId) => {
    const response = await axios.delete(
      `${API}/registrations/${registrationId}`,
      { headers: getAuthHeaders() }
    );
    return response.data;
  }
};

export const adminAPI = {
  getStats: async () => {
    const response = await axios.get(
      `${API}/admin/stats`,
      { headers: getAuthHeaders() }
    );
    return response.data;
  },

  getAllRegistrations: async () => {
    const response = await axios.get(
      `${API}/admin/registrations`,
      { headers: getAuthHeaders() }
    );
    return response.data;
  }
};

export const cloudinaryAPI = {
  getSignature: async (resourceType = 'image', folder = 'events') => {
    const response = await axios.get(
      `${API}/cloudinary/signature?resource_type=${resourceType}&folder=${folder}`
    );
    return response.data;
  },

  uploadImage: async (file) => {
    const sig = await cloudinaryAPI.getSignature('image', 'events');

    const formData = new FormData();
    formData.append('file', file);
    formData.append('api_key', sig.api_key);
    formData.append('timestamp', sig.timestamp);
    formData.append('signature', sig.signature);
    formData.append('folder', sig.folder);

    const response = await axios.post(
      `https://api.cloudinary.com/v1_1/${sig.cloud_name}/image/upload`,
      formData
    );

    return response.data.secure_url;
  }
};