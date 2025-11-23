import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { UserCheck, UserX, Clock, CheckCircle2, XCircle } from "lucide-react";
import type { StudentWithDetails, AttendanceWithDetails } from "@shared/schema";

interface StudentRosterProps {
  busId: string;
}

export function StudentRoster({ busId }: StudentRosterProps) {
  const { toast } = useToast();
  const today = new Date().toISOString().split('T')[0];
  
  const { data: students = [], isLoading: studentsLoading } = useQuery<StudentWithDetails[]>({
    queryKey: ["/api/students", "bus", busId],
    queryFn: async () => {
      const res = await fetch(`/api/students?busId=${busId}`, { credentials: "include" });
      if (!res.ok) throw new Error(`${res.status}: ${await res.text()}`);
      return res.json();
    },
  });

  const { data: attendanceRecords = [], isLoading: attendanceLoading } = useQuery<AttendanceWithDetails[]>({
    queryKey: ["/api/attendance", "bus", busId, "date", today],
    queryFn: async () => {
      const res = await fetch(`/api/attendance?busId=${busId}&date=${today}`, { credentials: "include" });
      if (!res.ok) throw new Error(`${res.status}: ${await res.text()}`);
      return res.json();
    },
  });

  const checkInMutation = useMutation({
    mutationFn: async ({ studentId, stopId, attendanceId }: { studentId: string; stopId: string; attendanceId?: string }) => {
      if (attendanceId) {
        return apiRequest("PATCH", `/api/attendance/${attendanceId}`, {
          checkInTime: new Date().toISOString(),
          checkInStopId: stopId,
          status: "checked_in",
        });
      } else {
        return apiRequest("POST", `/api/attendance`, {
          studentId,
          busId,
          date: today,
          checkInTime: new Date().toISOString(),
          checkInStopId: stopId,
          status: "checked_in",
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/attendance"] });
      toast({
        title: "Student Checked In",
        description: "Attendance recorded successfully.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Check-in Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const checkOutMutation = useMutation({
    mutationFn: async ({ attendanceId, stopId }: { attendanceId: string; stopId: string }) => {
      return apiRequest("PATCH", `/api/attendance/${attendanceId}`, {
        checkOutTime: new Date().toISOString(),
        checkOutStopId: stopId,
        status: "checked_out",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/attendance"] });
      toast({
        title: "Student Checked Out",
        description: "Attendance updated successfully.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Check-out Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const markAbsentMutation = useMutation({
    mutationFn: async (studentId: string) => {
      return apiRequest("POST", `/api/attendance`, {
        studentId,
        busId,
        date: today,
        status: "absent",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/attendance"] });
      toast({
        title: "Student Marked Absent",
        description: "Attendance recorded successfully.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Mark Absent Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const getStudentAttendance = (studentId: string) => {
    return attendanceRecords.find(a => a.studentId === studentId);
  };

  const getStatusBadge = (status?: string) => {
    switch (status) {
      case "checked_in":
        return <Badge variant="default" className="gap-1"><CheckCircle2 className="h-3 w-3" />On Bus</Badge>;
      case "checked_out":
        return <Badge variant="secondary" className="gap-1"><Clock className="h-3 w-3" />Dropped Off</Badge>;
      case "absent":
        return <Badge variant="destructive" className="gap-1"><XCircle className="h-3 w-3" />Absent</Badge>;
      default:
        return <Badge variant="outline" className="gap-1"><Clock className="h-3 w-3" />Pending</Badge>;
    }
  };

  if (studentsLoading || attendanceLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Student Roster</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {[1, 2, 3].map(i => (
            <Skeleton key={i} className="h-20 w-full" />
          ))}
        </CardContent>
      </Card>
    );
  }

  if (students.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Student Roster</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-center py-8">
            No students assigned to this bus route yet.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Student Roster</CardTitle>
          <Badge variant="secondary">
            {students.length} Student{students.length !== 1 ? 's' : ''}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3" data-testid="student-roster">
          {students.map(student => {
            const attendance = getStudentAttendance(student.id);
            const canCheckIn = !attendance || attendance.status === "pending";
            const canCheckOut = attendance && attendance.status === "checked_in";
            const canMarkAbsent = !attendance || attendance.status === "pending";

            return (
              <div
                key={student.id}
                className="flex items-center justify-between p-3 rounded-md border hover-elevate"
                data-testid={`student-card-${student.id}`}
              >
                <div className="flex items-center gap-3 flex-1">
                  <Avatar>
                    <AvatarImage src={student.photoUrl || undefined} />
                    <AvatarFallback>
                      {student.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  
                  <div className="flex-1">
                    <div className="font-medium" data-testid={`text-student-name-${student.id}`}>
                      {student.name}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Grade {student.grade} • Stop: {student.pickupStop?.name || "Not assigned"}
                    </div>
                  </div>

                  <div className="mr-2">
                    {getStatusBadge(attendance?.status)}
                  </div>
                </div>

                <div className="flex gap-2">
                  {canCheckIn && (
                    <>
                      <Button
                        size="sm"
                        variant="default"
                        onClick={() => checkInMutation.mutate({ 
                          studentId: student.id, 
                          stopId: student.pickupStopId || "",
                          attendanceId: attendance?.status === "pending" ? attendance.id : undefined
                        })}
                        disabled={checkInMutation.isPending}
                        data-testid={`button-check-in-${student.id}`}
                        className="gap-1"
                      >
                        <UserCheck className="h-4 w-4" />
                        Check In
                      </Button>
                      {canMarkAbsent && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => markAbsentMutation.mutate(student.id)}
                          disabled={markAbsentMutation.isPending}
                          data-testid={`button-absent-${student.id}`}
                          className="gap-1"
                        >
                          <UserX className="h-4 w-4" />
                          Absent
                        </Button>
                      )}
                    </>
                  )}
                  
                  {canCheckOut && attendance && (
                    <Button
                      size="sm"
                      variant="default"
                      onClick={() => checkOutMutation.mutate({ 
                        attendanceId: attendance.id, 
                        stopId: student.dropoffStopId || "" 
                      })}
                      disabled={checkOutMutation.isPending}
                      data-testid={`button-check-out-${student.id}`}
                      className="gap-1"
                    >
                      <UserCheck className="h-4 w-4" />
                      Check Out
                    </Button>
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
