'use client';

import { useState, useMemo, useRef, useEffect, KeyboardEvent } from 'react';
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  startOfWeek,
  endOfWeek,
  isSameMonth,
  isSameDay,
  addMonths,
  subMonths,
} from 'date-fns';
import { es } from 'date-fns/locale';
import type { CalendarEvent } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { ChevronLeft, ChevronRight, PlusCircle, BookOpen, Calendar as CalendarIcon, StickyNote } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

const getEventTypeStyle = (type: CalendarEvent['type']) => {
    switch (type) {
        case 'class':
            return 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/50 dark:text-blue-300 dark:border-blue-800';
        case 'deadline':
            return 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900/50 dark:text-red-300 dark:border-red-800';
        case 'event':
            return 'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/50 dark:text-yellow-300 dark:border-yellow-800';
        case 'note':
            return 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/50 dark:text-green-300 dark:border-green-800';
        default:
            return 'bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600';
    }
}

const getEventIcon = (type: CalendarEvent['type']) => {
    switch(type) {
        case 'class': return <BookOpen className="h-3.5 w-3.5 mt-0.5"/>;
        case 'note': return <StickyNote className="h-3.5 w-3.5 mt-0.5"/>
        default: return <CalendarIcon className="h-3.5 w-3.5 mt-0.5" />;
    }
}

interface FullCalendarProps {
  events: CalendarEvent[];
}

export function FullCalendar({ events: initialEvents }: FullCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState<CalendarEvent[]>(initialEvents);
  const [editingDateKey, setEditingDateKey] = useState<string | null>(null);
  const [newNote, setNewNote] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    setEvents(initialEvents);
  }, [initialEvents]);

  useEffect(() => {
    if (editingDateKey && inputRef.current) {
      inputRef.current.focus();
    }
  }, [editingDateKey]);

  const firstDayOfMonth = startOfMonth(currentDate);
  const lastDayOfMonth = endOfMonth(currentDate);

  const daysInMonth = eachDayOfInterval({
    start: startOfWeek(firstDayOfMonth, { locale: es }),
    end: endOfWeek(lastDayOfMonth, { locale: es }),
  });

  const eventsByDate = useMemo(() => {
    return events.reduce((acc, event) => {
      const dateKey = format(new Date(event.date), 'yyyy-MM-dd');
      if (!acc[dateKey]) {
        acc[dateKey] = [];
      }
      acc[dateKey].push(event);
      return acc;
    }, {} as Record<string, CalendarEvent[]>);
  }, [events]);
  
  const handlePrevMonth = () => {
    setCurrentDate(subMonths(currentDate, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(addMonths(currentDate, 1));
  };
  
  const handleAddNoteClick = (dateKey: string) => {
    setEditingDateKey(dateKey);
  }

  const handleNoteKeyDown = (e: KeyboardEvent<HTMLInputElement>, day: Date) => {
    if (e.key === 'Enter') {
      if (newNote.trim()) {
        const newEvent: CalendarEvent = {
          id: `note-${Date.now()}`,
          title: newNote,
          type: 'note',
          date: day,
        };
        setEvents(prev => [...prev, newEvent]);
        toast({
            title: "Nota añadida",
            description: `Se añadió la nota "${newNote}" al calendario.`,
        });
        setNewNote('');
        setEditingDateKey(null);
      }
    } else if (e.key === 'Escape') {
      setNewNote('');
      setEditingDateKey(null);
    }
  };

  const weekDays = ['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom'];

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" onClick={handlePrevMonth}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <h2 className="text-lg font-semibold w-32 text-center capitalize">
              {format(currentDate, 'MMMM yyyy', { locale: es })}
            </h2>
            <Button variant="outline" size="icon" onClick={handleNextMonth}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-7 border-t border-l border-border">
          {weekDays.map((day) => (
            <div key={day} className="p-2 text-center text-sm font-medium text-muted-foreground capitalize border-r border-b">
              {day}
            </div>
          ))}

          {daysInMonth.map((day) => {
            const dateKey = format(day, 'yyyy-MM-dd');
            const dayEvents = eventsByDate[dateKey] || [];
            const isCurrentMonth = isSameMonth(day, currentDate);
            const isEditing = editingDateKey === dateKey;

            return (
              <div
                key={day.toString()}
                className={cn(
                  'h-40 p-2 border-r border-b flex flex-col relative group',
                  !isCurrentMonth && 'bg-muted/50 text-muted-foreground opacity-50'
                )}
              >
                <div className="flex justify-between items-start">
                    <span className={cn(
                        'font-medium',
                        isSameDay(day, new Date()) && 'flex items-center justify-center h-6 w-6 rounded-full bg-primary text-primary-foreground'
                    )}>
                    {format(day, 'd')}
                    </span>
                    {isCurrentMonth && !isEditing && (
                        <Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => handleAddNoteClick(dateKey)}>
                            <PlusCircle className="h-4 w-4" />
                        </Button>
                    )}
                </div>

                {isEditing ? (
                  <div className="mt-1">
                    <Input
                      ref={inputRef}
                      type="text"
                      placeholder="Añadir nota..."
                      value={newNote}
                      onChange={(e) => setNewNote(e.target.value)}
                      onKeyDown={(e) => handleNoteKeyDown(e, day)}
                      onBlur={() => setEditingDateKey(null)}
                      className="h-8 text-sm"
                    />
                  </div>
                ) : (
                  <div className="mt-1 space-y-1 overflow-y-auto">
                      {dayEvents.map(event => (
                          <Badge key={event.id} variant="outline" className={cn("w-full justify-start text-left whitespace-normal h-auto", getEventTypeStyle(event.type))}>
                            <div className="flex items-start gap-1.5">
                              {getEventIcon(event.type)}
                              <div className="flex flex-col">
                                  <span className="font-semibold text-xs">{event.title}</span>
                                  {event.time && <span className="text-xs">{event.time}</span>}
                              </div>
                            </div>
                          </Badge>
                      ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
