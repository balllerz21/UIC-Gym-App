'use client';

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, HelpCircle, Mail, MessageSquare, Book, FileText } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { onAuthChanged } from "@/app/utils/auth";
import type { User as FirebaseUser } from "firebase/auth";
import ProfileDropdown from "@/components/ProfileDropdown";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChevronDown } from "lucide-react";

export default function HelpPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [openFaq, setOpenFaq] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthChanged((firebaseUser: FirebaseUser | null) => {
      if (!firebaseUser) {
        router.replace('/');
        return;
      }

      setLoading(false);
    });

    return () => unsubscribe();
  }, [router]);

  const faqs = [
    {
      id: '1',
      question: 'How do I log a workout?',
      answer: 'Navigate to the "Log Workout" page from your dashboard. Click the microphone button to start recording, describe your workout clearly (e.g., "Bench press, 3 sets of 10 at 185 pounds"), then click stop when finished. Review the transcription and save your workout.',
    },
    {
      id: '2',
      question: 'How does the AI Assistant work?',
      answer: 'The AI Assistant uses your workout history to provide personalized recommendations. Ask questions about form, nutrition, training plans, or get advice based on your recent workouts. The assistant has access to your workout data to give context-aware responses.',
    },
    {
      id: '3',
      question: 'How do I view my workout history?',
      answer: 'Your workout history is displayed on the Dashboard page. You can see your recent workouts, weekly summary, and statistics including your current streak, workouts this week, and total workouts logged.',
    },
    {
      id: '4',
      question: 'Can I edit or delete a workout?',
      answer: 'Yes! You can edit workouts from your workout history. Navigate to the workout you want to edit and use the edit option. You can also delete workouts if needed.',
    },
    {
      id: '5',
      question: 'How do I reset my password?',
      answer: 'Click "Forgot password?" on the login page. Enter your email address and you\'ll receive a link to reset your password.',
    },
    {
      id: '6',
      question: 'What data does the app collect?',
      answer: 'The app collects your workout data, email address, and conversation history with the AI assistant. This data is used to provide personalized recommendations and track your fitness progress. Your data is stored securely and is only accessible to you.',
    },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-600">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b-2 shadow-sm" style={{ borderBottomColor: '#D50032' }}>
        <div className="max-w-7xl mx-auto px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => router.push('/dashboard')}
              className="hover:bg-gray-100 rounded-lg"
            >
              <ArrowLeft className="w-5 h-5" style={{ color: '#D50032' }} />
            </Button>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#D50032' }}>
                <HelpCircle className="w-6 h-6 text-white" />
              </div>
              <h1 style={{ color: '#D50032' }}>Help & Support</h1>
            </div>
          </div>
          <ProfileDropdown />
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-8 py-8">
        {/* Quick Actions */}
        <div className="grid md:grid-cols-1 gap-4 mb-8">
          {/* <Card className="p-6 cursor-pointer hover:shadow-lg transition-shadow" onClick={() => router.push('/ai-recommendations')}>
            <MessageSquare className="w-8 h-8 mb-3" style={{ color: '#0033A0' }} />
            <h3 className="font-semibold mb-2">Chat with AI</h3>
            <p className="text-sm text-gray-600">Get instant help from our AI assistant</p>
          </Card> */}

          <Card className="p-6 cursor-pointer hover:shadow-lg transition-shadow" onClick={() => window.open('mailto:kperez39@uic.edu, mgual2@uic.edu, avisw2@uic.edu, glech2@uic.edu ? &subject=Help Needed in UIC Gym Tracker app')}>
            <Mail className="w-8 h-8 mb-3" style={{ color: '#0033A0' }} />
            <h3 className="font-semibold mb-2">Contact Support</h3>
            <p className="text-sm text-gray-600">Email us at kperez39@uic.edu, mgual2@uic.edu, avisw2@uic.edu or glech2@uic.edu</p>
          </Card>

          {/* <Card className="p-6 cursor-pointer hover:shadow-lg transition-shadow">
            <Book className="w-8 h-8 mb-3" style={{ color: '#0033A0' }} />
            <h3 className="font-semibold mb-2">Documentation</h3>
            <p className="text-sm text-gray-600">View our user guide and tutorials</p>
          </Card> */}
        </div>

        {/* FAQ Section */}
        <Card className="p-8 shadow-md">
          <div className="flex items-center gap-3 mb-6">
            <FileText className="w-6 h-6" style={{ color: '#0033A0' }} />
            <h2 className="text-xl font-semibold" style={{ color: '#0033A0' }}>Frequently Asked Questions</h2>
          </div>

          <div className="space-y-3">
            {faqs.map((faq) => (
              <Collapsible
                key={faq.id}
                open={openFaq === faq.id}
                onOpenChange={(open) => setOpenFaq(open ? faq.id : null)}
              >
                <CollapsibleTrigger className="flex items-center justify-between w-full p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors text-left">
                  <span className="font-medium text-gray-900">{faq.question}</span>
                  <ChevronDown
                    className={`w-5 h-5 transition-transform ${openFaq === faq.id ? 'rotate-180' : ''}`}
                    style={{ color: '#0033A0' }}
                  />
                </CollapsibleTrigger>
                <CollapsibleContent className="pt-3 px-4 pb-4">
                  <p className="text-gray-700">{faq.answer}</p>
                </CollapsibleContent>
              </Collapsible>
            ))}
          </div>
        </Card>

        {/* Additional Resources */}
        <Card className="p-8 shadow-md mt-6">
          <h2 className="text-xl font-semibold mb-4" style={{ color: '#0033A0' }}>Additional Resources</h2>
          <div className="space-y-4">
            <div className="p-4 bg-gray-50 rounded-lg">
              <h3 className="font-semibold mb-2">Getting Started Guide</h3>
              <p className="text-sm text-gray-600 mb-3">
                New to UIC Gym Tracker? Check out our getting started guide to learn the basics of logging workouts and using the AI assistant.
              </p>
              <Button variant="outline" size="sm" style={{ borderColor: '#D50032', color: '#D50032' }}>
                View Guide
              </Button>
            </div>

            <Separator />

            <div className="p-4 bg-gray-50 rounded-lg">
              <h3 className="font-semibold mb-2">Privacy & Security</h3>
              <p className="text-sm text-gray-600 mb-3">
                Learn about how we protect your data and privacy. Your workout data is encrypted and stored securely.
              </p>
              <Button variant="outline" size="sm" style={{ borderColor: '#D50032', color: '#D50032' }}>
                Privacy Policy
              </Button>
            </div>
          </div>
        </Card>

        {/* Back Button */}
        <div className="mt-6">
          <Button
            variant="outline"
            onClick={() => router.push('/dashboard')}
            className="w-full"
            style={{ borderColor: '#0033A0', color: '#0033A0' }}
          >
            Back to Dashboard
          </Button>
        </div>
      </main>
    </div>
  );
}
