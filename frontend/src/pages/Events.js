import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { eventsAPI, registrationsAPI } from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import { EventCard } from '@/components/EventCard';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import { toast } from 'sonner';

export const Events = () => {
  const { user, isAuthenticated } = useAuth();
  const [events, setEvents] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadEvents();
    if (isAuthenticated && user) {
      loadUserRegistrations();
    }
  }, [search, isAuthenticated, user]);

  const loadEvents = async () => {
    try {
      const data = await eventsAPI.getAll(search);
      setEvents(data);
    } catch (error) {
      toast.error('Failed to load events');
    } finally {
      setLoading(false);
    }
  };

  const loadUserRegistrations = async () => {
    if (!user) return;
    try {
      const data = await registrationsAPI.getUserRegistrations(user.id);
      setRegistrations(data.map(reg => reg.event.id));
    } catch (error) {
      console.error('Failed to load registrations');
    }
  };

  const handleRegister = async (eventId) => {
    if (!isAuthenticated) {
      toast.error('Please login to register for events');
      navigate('/login');
      return;
    }

    try {
      await registrationsAPI.register(eventId);
      toast.success('Successfully registered for the event!');
      setRegistrations([...registrations, eventId]);
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Registration failed');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading events...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F9FAFB]" data-testid="events-page">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-4xl sm:text-5xl font-semibold text-foreground tracking-tight mb-2" data-testid="events-page-title">
            Explore Events
          </h1>
          <p className="text-muted-foreground">Discover and register for upcoming college events</p>
        </div>

        <div className="mb-8">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search events by title, description, or location..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 focus:ring-2 focus:ring-[#002FA7] focus:ring-offset-1 focus:outline-none"
              data-testid="events-search-input"
            />
          </div>
        </div>

        {events.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                onRegister={handleRegister}
                isRegistered={registrations.includes(event.id)}
                showActions={true}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-muted-foreground text-lg" data-testid="no-events-message">
              {search ? 'No events found matching your search' : 'No events available at the moment'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};