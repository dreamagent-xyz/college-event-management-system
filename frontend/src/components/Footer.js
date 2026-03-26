import React from 'react';
import { Calendar, Mail, Github } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="bg-white border-t border-gray-200 mt-auto" data-testid="app-footer">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
          <div className="flex items-center space-x-2">
            <Calendar className="h-5 w-5 text-[#002FA7]" />
            <span className="text-lg font-semibold text-foreground">EventHub</span>
          </div>
          
          <p className="text-sm text-muted-foreground">
            © 2026 College Event Management System. All rights reserved.
          </p>
          
          <div className="flex items-center space-x-4">
            <a
              href="mailto:contact@eventhub.com"
              className="text-muted-foreground hover:text-[#002FA7] transition-colors duration-200"
              data-testid="footer-email-link"
            >
              <Mail className="h-5 w-5" />
            </a>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-[#002FA7] transition-colors duration-200"
              data-testid="footer-github-link"
            >
              <Github className="h-5 w-5" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};