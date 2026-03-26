import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { eventsAPI, adminAPI } from '@/services/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Calendar, Users, CheckCircle, Plus, Edit, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';

export const AdminDashboard = () => {
  const [stats, setStats] = useState({ total_events: 0, total_users: 0, total_registrations: 0 });
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [statsData, eventsData] = await Promise.all([
        adminAPI.getStats(),
        eventsAPI.getAll()
      ]);
      setStats(statsData);
      setEvents(eventsData);
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (eventId) => {
    if (!window.confirm('Are you sure you want to delete this event?')) return;

    try {
      await eventsAPI.delete(eventId);
      toast.success('Event deleted successfully');
      loadData();
    } catch (error) {
      toast.error('Failed to delete event');
    }
  };

  const formatDate = (dateString) => {
    try {
      return format(new Date(dateString), 'MMM dd, yyyy');
    } catch {
      return dateString;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F9FAFB]" data-testid="admin-dashboard">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl sm:text-5xl font-semibold text-foreground tracking-tight mb-2" data-testid="admin-dashboard-title">
              Admin Dashboard
            </h1>
            <p className="text-muted-foreground">Manage events and view statistics</p>
          </div>
          <Button
            onClick={() => navigate('/admin/event/create')}
            className="bg-[#002FA7] text-white hover:bg-blue-800 transition-colors duration-200"
            data-testid="create-event-button"
          >
            <Plus className="h-4 w-4 mr-2" />
            Create Event
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-white border border-gray-200" data-testid="stats-total-events">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Events</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-2">
                <Calendar className="h-5 w-5 text-[#002FA7]" />
                <span className="text-3xl font-semibold text-foreground">{stats.total_events}</span>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border border-gray-200" data-testid="stats-total-users">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Users</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-2">
                <Users className="h-5 w-5 text-[#002FA7]" />
                <span className="text-3xl font-semibold text-foreground">{stats.total_users}</span>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border border-gray-200" data-testid="stats-total-registrations">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Registrations</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-5 w-5 text-[#002FA7]" />
                <span className="text-3xl font-semibold text-foreground">{stats.total_registrations}</span>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="bg-white border border-gray-200" data-testid="events-table-card">
          <CardHeader>
            <CardTitle>Event Management</CardTitle>
          </CardHeader>
          <CardContent>
            {events.length > 0 ? (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Title</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {events.map((event) => (
                      <TableRow key={event.id} data-testid={`event-row-${event.id}`}>
                        <TableCell className="font-medium" data-testid={`event-title-${event.id}`}>{event.title}</TableCell>
                        <TableCell data-testid={`event-date-${event.id}`}>{formatDate(event.date)}</TableCell>
                        <TableCell data-testid={`event-location-${event.id}`}>{event.location}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end space-x-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => navigate(`/admin/event/edit/${event.id}`)}
                              data-testid={`edit-event-button-${event.id}`}
                              className="hover:bg-gray-100 hover:text-gray-900 transition-colors duration-200"
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDelete(event.id)}
                              data-testid={`delete-event-button-${event.id}`}
                              className="hover:bg-red-50 hover:text-red-600 transition-colors duration-200"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <div className="text-center py-12">
                <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground" data-testid="no-events-message">No events created yet</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};