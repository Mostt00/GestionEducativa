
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
  parseISO,
} from 'date-fns';
import { es } from 'date-fns/locale';
import type { CalendarEvent, UserCalendarNote, User } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { ChevronLeft, ChevronRight, PlusCircle, BookOpen, Calendar as CalendarIcon, StickyNote, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { useFirestore } from '@/firebase';
import { listenToUserNotes, createUserNote, deleteUserNote } from '@/lib/calendar-actions';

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
  user: User;
  events: CalendarEvent[];
}

export function FullCalendar({ user, events: initialEvents }: FullCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [staticEvents] = useState<CalendarEvent[]>(initialEvents);
  const [userNotes, setUserNotes] = useState<UserCalendarNote[]>([]);
  const [editingDateKey, setEditingDateKey] = useState<string | null>(null);
  const [newNote, setNewNote] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const firestore = useFirestore();
  const { toast } = useToast();

  useEffect(() => {
    if (!firestore || !user) return;

    const unsubscribe = listenToUserNotes(
      firestore,
      user.uid,
      (notes) => setUserNotes(notes),
      (error) => {
        toast({
          variant: 'destructive',
          title: 'Error al cargar notas',
          description: error.message,
        });
      }
    );

    return () => unsubscribe();
  }, [firestore, user, toast]);

  const allEvents = useMemo(() => {
    const userEvents: CalendarEvent[] = userNotes.map(note => ({
      id: note.id,
      title: note.title,
      type: 'note',
      date: parseISO(note.date),
      isUserNote: true,
    }));
    return [...staticEvents, ...userEvents];
  }, [staticEvents, userNotes]);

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
    return allEvents.reduce((acc, event) => {
      const dateKey = format(new Date(event.date), 'yyyy-MM-dd');
      if (!acc[dateKey]) {
        acc[dateKey] = [];
      }
      acc[dateKey].push(event);
      return acc;
    }, {} as Record<string, CalendarEvent[]>);
  }, [allEvents]);
  
  const handlePrevMonth = () => setCurrentDate(subMonths(currentDate, 1));
  const handleNextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const handleAddNoteClick = (dateKey: string) => setEditingDateKey(dateKey);

  const handleNoteKeyDown = async (e: KeyboardEvent<HTMLInputElement>, day: Date) => {
    if (e.key !== 'Enter') return;
    if (!newNote.trim() || !firestore || !user) return;

    try {
      await createUserNote(firestore, user.uid, {
        title: newNote.trim(),
        date: format(day, 'yyyy-MM-dd'),
      });
      toast({
        title: "Nota añadida",
        description: `Se añadió la nota "${newNote}" al calendario.`,
      });
      setNewNote('');
      setEditingDateKey(null);
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Error al añadir nota',
        description: error.message,
      });
    }
  };
  
  const handleDeleteNote = async (noteId: string) => {
    if (!firestore || !user) return;
    try {
        await deleteUserNote(firestore, user.uid, noteId);
        toast({ title: 'Nota eliminada' });
    } catch (error: any) {
        toast({
            variant: 'destructive',
            title: 'Error al eliminar',
            description: error.message,
        });
    }
  }

  const weekDays = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];

  return (
    <Card>
      <CardContent className="p-2 sm:p-4">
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
            <div key={day} className="p-2 text-center text-xs sm:text-sm font-medium text-muted-foreground capitalize border-r border-b">
              <span className="hidden sm:inline">{day}</span>
              <span className="sm:hidden">{day.charAt(0).toUpperCase()}</span>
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
                  'min-h-[12vh] p-2 border-r border-b flex flex-col relative group/day',
                  !isCurrentMonth && 'bg-muted/50 text-muted-foreground opacity-50'
                )}
              >
                <div className="flex justify-between items-start flex-shrink-0">
                    <span className={cn(
                        'text-xs sm:text-sm font-medium',
                        isSameDay(day, new Date()) && 'flex items-center justify-center h-6 w-6 rounded-full bg-primary text-primary-foreground'
                    )}>
                    {format(day, 'd')}
                    </span>
                    {isCurrentMonth && !isEditing && (
                        <Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover/day:opacity-100 transition-opacity" onClick={() => handleAddNoteClick(dateKey)}>
                            <PlusCircle className="h-4 w-4" />
                        </Button>
                    )}
                </div>

                <div className="flex-grow mt-1 space-y-1 overflow-y-auto">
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
                        dayEvents.map(event => (
                            <div key={event.id} className="group/event relative">
                                <Badge variant="outline" className={cn("w-full justify-start text-left whitespace-normal h-auto", getEventTypeStyle(event.type))}>
                                <div className="flex items-start gap-1.5">
                                    {getEventIcon(event.type)}
                                    <div className="flex flex-col">
                                        <span className="font-semibold text-xs">{event.title}</span>
                                        {event.time && <span className="text-xs">{event.time}</span>}
                                    </div>
                                </div>
                                </Badge>
                                {event.isUserNote && (
                                    <Button 
                                        variant="destructive" 
                                        size="icon" 
                                        className="absolute -top-2 -right-2 h-5 w-5 rounded-full opacity-0 group-hover/event:opacity-100 transition-opacity"
                                        onClick={() => handleDeleteNote(event.id)}
                                    >
                                        <Trash2 className="h-3 w-3" />
                                    </Button>
                                )}
                            </div>
                        ))
                    )}
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
