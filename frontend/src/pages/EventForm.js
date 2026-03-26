import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { eventsAPI, cloudinaryAPI } from '@/services/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Upload, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export const EventForm = () => {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: '',
    location: '',
    image_url: ''
  });
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');

  useEffect(() => {
    if (isEdit) {
      loadEvent();
    }
  }, [id]);

  const loadEvent = async () => {
    try {
      const event = await eventsAPI.getById(id);
      setFormData({
        title: event.title,
        description: event.description,
        date: event.date,
        location: event.location,
        image_url: event.image_url || ''
      });
      if (event.image_url) {
        setImagePreview(event.image_url);
      }
    } catch (error) {
      toast.error('Failed to load event');
      navigate('/admin');
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const uploadImage = async () => {
    if (!imageFile) return formData.image_url;

    setUploading(true);
    try {
      const imageUrl = await cloudinaryAPI.uploadImage(imageFile);
      return imageUrl;
    } catch (error) {
      toast.error('Failed to upload image');
      return formData.image_url;
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const imageUrl = await uploadImage();
      const eventData = { ...formData, image_url: imageUrl };

      if (isEdit) {
        await eventsAPI.update(id, eventData);
        toast.success('Event updated successfully');
      } else {
        await eventsAPI.create(eventData);
        toast.success('Event created successfully');
      }

      navigate('/admin');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to save event');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB]" data-testid="event-form-page">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-2xl mx-auto">
          <div className="mb-8">
            <h1 className="text-4xl sm:text-5xl font-semibold text-foreground tracking-tight mb-2" data-testid="event-form-title">
              {isEdit ? 'Edit Event' : 'Create New Event'}
            </h1>
            <p className="text-muted-foreground">{isEdit ? 'Update event details' : 'Add a new event to the system'}</p>
          </div>

          <Card className="bg-white border border-gray-200">
            <CardHeader>
              <CardTitle>Event Details</CardTitle>
              <CardDescription>Fill in the information below</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="title">Event Title</Label>
                  <Input
                    id="title"
                    name="title"
                    type="text"
                    placeholder="Annual Tech Fest 2026"
                    value={formData.title}
                    onChange={handleChange}
                    required
                    data-testid="event-form-title-input"
                    className="focus:ring-2 focus:ring-[#002FA7] focus:ring-offset-1 focus:outline-none"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    name="description"
                    placeholder="Describe your event..."
                    value={formData.description}
                    onChange={handleChange}
                    required
                    rows={4}
                    data-testid="event-form-description-input"
                    className="focus:ring-2 focus:ring-[#002FA7] focus:ring-offset-1 focus:outline-none"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="date">Event Date</Label>
                  <Input
                    id="date"
                    name="date"
                    type="date"
                    value={formData.date}
                    onChange={handleChange}
                    required
                    data-testid="event-form-date-input"
                    className="focus:ring-2 focus:ring-[#002FA7] focus:ring-offset-1 focus:outline-none"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="location">Location</Label>
                  <Input
                    id="location"
                    name="location"
                    type="text"
                    placeholder="Main Auditorium, Building A"
                    value={formData.location}
                    onChange={handleChange}
                    required
                    data-testid="event-form-location-input"
                    className="focus:ring-2 focus:ring-[#002FA7] focus:ring-offset-1 focus:outline-none"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="image">Event Image</Label>
                  <div className="space-y-4">
                    {imagePreview && (
                      <div className="relative w-full h-48 border border-gray-200 rounded-md overflow-hidden">
                        <img
                          src={imagePreview}
                          alt="Event preview"
                          className="w-full h-full object-cover"
                          data-testid="event-form-image-preview"
                        />
                      </div>
                    )}
                    <div className="flex items-center space-x-2">
                      <Input
                        id="image"
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        data-testid="event-form-image-input"
                        className="focus:ring-2 focus:ring-[#002FA7] focus:ring-offset-1 focus:outline-none"
                      />
                      {uploading && <Loader2 className="h-4 w-4 animate-spin" />}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Upload an image for your event. Recommended size: 1024x768px
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-4 pt-4">
                  <Button
                    type="submit"
                    disabled={loading || uploading}
                    className="bg-[#002FA7] text-white hover:bg-blue-800 transition-colors duration-200"
                    data-testid="event-form-submit-button"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        {isEdit ? 'Updating...' : 'Creating...'}
                      </>
                    ) : (
                      isEdit ? 'Update Event' : 'Create Event'
                    )}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => navigate('/admin')}
                    data-testid="event-form-cancel-button"
                    className="hover:bg-gray-100 hover:text-gray-900 transition-colors duration-200"
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};