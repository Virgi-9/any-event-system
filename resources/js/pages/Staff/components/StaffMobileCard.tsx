import React from 'react';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { UserCog } from 'lucide-react';

interface StaffAssignmentItem {
    id: string;
    roleName: string;
    roleSlug: string;
    eventName: string;
    scopeKey: string;
    active: boolean;
}

interface StaffUserItem {
    id: string;
    name: string;
    email: string;
    createdAt?: string;
    assignments: StaffAssignmentItem[];
}

interface StaffMobileCardProps {
    staff: StaffUserItem;
    onManageAssignments: (staff: StaffUserItem) => void;
}

export function StaffMobileCard({ staff, onManageAssignments }: StaffMobileCardProps) {
    return (
        <Card className="border border-border shadow-xs hover:border-border/80 transition-colors">
            <CardContent className="p-3.5 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                        <p className="font-semibold text-sm text-foreground truncate">{staff.name}</p>
                        <p className="text-xs text-muted-foreground font-mono truncate">{staff.email}</p>
                    </div>
                    <span className="text-[11px] font-mono text-muted-foreground bg-muted/60 px-1.5 py-0.5 rounded shrink-0">
                        ID #{staff.id}
                    </span>
                </div>

                <div className="pt-2 border-t border-border/50 space-y-1.5">
                    <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
                        Penugasan & Peran
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                        {staff.assignments.length === 0 ? (
                            <span className="text-xs text-muted-foreground italic">
                                Belum ada penugasan
                            </span>
                        ) : (
                            staff.assignments.map((asg) => (
                                <Badge
                                    key={asg.id}
                                    variant="primary"
                                    title={`Lingkup: ${asg.eventName} (${asg.scopeKey})`}
                                    className="text-[11px]"
                                >
                                    {asg.roleName}
                                </Badge>
                            ))
                        )}
                    </div>
                </div>

                {staff.createdAt && (
                    <div className="text-[11px] text-muted-foreground">
                        Terdaftar: {staff.createdAt}
                    </div>
                )}

                <div className="pt-2 border-t border-border/50">
                    <Button
                        variant="outline"
                        className="w-full min-h-[44px] text-xs justify-center"
                        onClick={() => onManageAssignments(staff)}
                    >
                        <UserCog className="mr-1.5 h-3.5 w-3.5" />
                        Kelola Penugasan
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}
