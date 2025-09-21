
'use client';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { PlusCircle, Users, Eye, Edit, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useState, useEffect } from 'react';
import { TeacherClass } from '@/lib/types';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { getTeacherClasses } from '@/lib/services/classes';

export default function MyClassesPage() {
    const { toast } = useToast();
    const [teacherClasses, setTeacherClasses] = useState<TeacherClass[]>([]);

    useEffect(() => {
        const fetchClasses = async () => {
            const classes = await getTeacherClasses();
            setTeacherClasses(classes);
        };
        fetchClasses();
    }, []);

    const handleAction = (action: string, className: string) => {
        toast({
            title: `${action} Class`,
            description: `This action for "${className}" is a placeholder for a real implementation.`
        })
    }

    const handleDelete = (classId: string) => {
        setTeacherClasses(prev => prev.filter(c => c.id !== classId));
        toast({
            variant: "destructive",
            title: "Class Deleted",
            description: "The class has been removed from your list."
        });
    }

    return (
        <div className="space-y-6">
             <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div className='space-y-1'>
                    <h1 className="text-3xl font-bold">My Classes</h1>
                    <p className="text-muted-foreground">Manage your live classes and view student enrollment.</p>
                </div>
                <Button onClick={() => handleAction('Create', 'New Class')}>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Create New Class
                </Button>
            </div>
            <Card>
                <CardHeader>
                    <CardTitle>Class Management</CardTitle>
                    <CardDescription>An overview of all your scheduled and completed classes.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Class Name</TableHead>
                                <TableHead>Subject</TableHead>
                                <TableHead>Students Enrolled</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {teacherClasses.map((tClass) => (
                                <TableRow key={tClass.id}>
                                    <TableCell className="font-medium">{tClass.className}</TableCell>
                                    <TableCell>{tClass.subject}</TableCell>
                                    <TableCell className="flex items-center gap-2">
                                        <Users className="h-4 w-4 text-muted-foreground"/>
                                        {tClass.enrolled}
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant={
                                            tClass.status === 'Ongoing' ? 'default' 
                                            : tClass.status === 'Upcoming' ? 'secondary' 
                                            : 'outline'
                                        }>{tClass.status}</Badge>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex gap-2 justify-end">
                                            <Button variant="outline" size="icon" onClick={() => handleAction('View', tClass.className)}><Eye className="h-4 w-4"/></Button>
                                            <Button variant="outline" size="icon" onClick={() => handleAction('Edit', tClass.className)}><Edit className="h-4 w-4"/></Button>
                                            <AlertDialog>
                                                <AlertDialogTrigger asChild>
                                                    <Button variant="destructive" size="icon"><Trash2 className="h-4 w-4"/></Button>
                                                </AlertDialogTrigger>
                                                <AlertDialogContent>
                                                    <AlertDialogHeader>
                                                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                                    <AlertDialogDescription>
                                                        This action cannot be undone. This will permanently delete the class "{tClass.className}".
                                                    </AlertDialogDescription>
                                                    </AlertDialogHeader>
                                                    <AlertDialogFooter>
                                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                    <AlertDialogAction onClick={() => handleDelete(tClass.id)}>Delete</AlertDialogAction>
                                                    </AlertDialogFooter>
                                                </AlertDialogContent>
                                            </AlertDialog>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    )
}

    