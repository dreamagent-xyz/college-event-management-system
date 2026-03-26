import React, { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { registrationsAPI } from '@/services/api';
import { EventCard } from '@/components/EventCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

export const UserDashboard = () => {
  const { user } = useAuth();
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRegistrations();
  }, [user]);

  const loadRegistrations = async () => {
    if (!user) return;
    
    try {
      const data = await registrationsAPI.getUserRegistrations(user.id);
      setRegistrations(data);
    } catch (error) {
      toast.error('Failed to load registrations');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  const upcomingEvents = registrations.filter(reg => {
    const eventDate = new Date(reg.event.date);
    return eventDate >= new Date();
  });

  const pastEvents = registrations.filter(reg => {
    const eventDate = new Date(reg.event.date);
    return eventDate < new Date();
  });

  return (
    <div className="min-h-screen bg-[#F9FAFB]" data-testid="user-dashboard">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-4xl sm:text-5xl font-semibold text-foreground tracking-tight mb-2" data-testid="user-dashboard-title">
            Welcome, {user?.name}
          </h1>
          <p className="text-muted-foreground">Manage your event registrations</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-white border border-gray-200" data-testid="stats-total-registrations">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Registrations</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-2">
                <Calendar className="h-5 w-5 text-[#002FA7]" />
                <span className="text-3xl font-semibold text-foreground">{registrations.length}</span>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border border-gray-200" data-testid="stats-upcoming-events">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Upcoming Events</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-5 w-5 text-[#002FA7]" />
                <span className="text-3xl font-semibold text-foreground">{upcomingEvents.length}</span>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border border-gray-200" data-testid="stats-past-events">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Past Events</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-2">
                <Calendar className="h-5 w-5 text-muted-foreground" />
                <span className="text-3xl font-semibold text-foreground">{pastEvents.length}</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {upcomingEvents.length > 0 && (
          <div className="mb-12">
            <h2 className="text-2xl sm:text-3xl font-semibold text-foreground tracking-tight mb-6" data-testid="upcoming-events-section">
              Upcoming Events
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {upcomingEvents.map(({ event }) => (
                <EventCard
                  key={event.id}
                  event={event}
                  isRegistered={true}
                  showActions={true}
                />
              ))}
            </div>
          </div>
        )}

        {pastEvents.length > 0 && (
          <div>
            <h2 className="text-2xl sm:text-3xl font-semibold text-foreground tracking-tight mb-6" data-testid="past-events-section">
              Past Events
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {pastEvents.map(({ event }) => (
                <EventCard
                  key={event.id}
                  event={event}
                  isRegistered={true}
                  showActions={false}
                />
              ))}
            </div>
          </div>
        )}

        {registrations.length === 0 && (
          <Card className="bg-white border border-gray-200">
            <CardContent className="p-12 text-center">
              <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-foreground mb-2">No Registrations Yet</h3>
              <p className="text-muted-foreground mb-4">You haven't registered for any events yet.</p>
              <a
                href="/events"
                className="inline-block px-6 py-2 bg-[#002FA7] text-white rounded-md hover:bg-blue-800 transition-colors duration-200"
                data-testid="browse-events-link"
              >
                Browse Events
              </a>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};