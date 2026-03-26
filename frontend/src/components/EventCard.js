import React from 'react';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar, MapPin, User } from 'lucide-react';
import { format } from 'date-fns';

export const EventCard = ({ event, onRegister, isRegistered, showActions = true }) => {
  const defaultImage = 'https://images.unsplash.com/photo-1757143090778-311db757078d?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1Nzh8MHwxfHNlYXJjaHwzfHxjb2xsZWdlJTIwc3R1ZGVudHMlMjBjYW1wdXMlMjBldmVudHxlbnwwfHx8fDE3NzQ1MjUwOTJ8MA&ixlib=rb-4.1.0&q=85';

  const formatDate = (dateString) => {
    try {
      return format(new Date(dateString), 'MMM dd, yyyy');
    } catch {
      return dateString;
    }
  };

  return (
    <Card 
      className="overflow-hidden bg-white border border-gray-200 hover:-translate-y-1 hover:shadow-md hover:border-gray-300 transition-all duration-200"
      data-testid={`event-card-${event.id}`}
    >
      <div className="max-h-48 overflow-hidden">
        <img
          src={event.image_url || defaultImage}
          alt={event.title}
          className="w-full h-48 object-cover"
          data-testid={`event-card-image-${event.id}`}
        />
      </div>
      <CardContent className="p-6">
        <h3 
          className="text-xl font-semibold text-foreground mb-2 tracking-tight"
          data-testid={`event-card-title-${event.id}`}
        >
          {event.title}
        </h3>
        <p 
          className="text-sm text-muted-foreground leading-relaxed mb-4"
          data-testid={`event-card-description-${event.id}`}
        >
          {event.description}
        </p>
        <div className="space-y-2">
          <div className="flex items-center text-sm text-muted-foreground">
            <Calendar className="h-4 w-4 mr-2 text-[#002FA7]" />
            <span data-testid={`event-card-date-${event.id}`}>{formatDate(event.date)}</span>
          </div>
          <div className="flex items-center text-sm text-muted-foreground">
            <MapPin className="h-4 w-4 mr-2 text-[#002FA7]" />
            <span data-testid={`event-card-location-${event.id}`}>{event.location}</span>
          </div>
        </div>
      </CardContent>
      {showActions && (
        <CardFooter className="p-6 pt-0">
          {isRegistered ? (
            <Button 
              disabled 
              variant="secondary" 
              className="w-full"
              data-testid={`event-card-registered-button-${event.id}`}
            >
              Registered
            </Button>
          ) : (
            <Button
              onClick={() => onRegister(event.id)}
              className="w-full bg-[#002FA7] text-white hover:bg-blue-800 transition-colors duration-200"
              data-testid={`event-card-register-button-${event.id}`}
            >
              Register Now
            </Button>
          )}
        </CardFooter>
      )}
    </Card>
  );
};