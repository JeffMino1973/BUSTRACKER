import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Bell, X } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import type { Notification } from "@shared/schema";
import emptyNotificationsImage from "@assets/generated_images/No_notifications_illustration_655e3328.png";

interface NotificationPanelProps {
  notifications: Notification[];
  onDismiss?: (id: string) => void;
  onClearAll?: () => void;
  className?: string;
}

export function NotificationPanel({
  notifications,
  onDismiss,
  onClearAll,
  className,
}: NotificationPanelProps) {
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "border-l-destructive";
      case "normal":
        return "border-l-primary";
      case "low":
        return "border-l-muted-foreground";
      default:
        return "border-l-border";
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "proximity":
        return "📍";
      case "reminder":
        return "⏰";
      case "alert":
        return "⚠️";
      default:
        return "🔔";
    }
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <Card className={className}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-lg flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Notifications
            {unreadCount > 0 && (
              <Badge variant="destructive" className="ml-1" data-testid="badge-unread-count">
                {unreadCount}
              </Badge>
            )}
          </CardTitle>
          {notifications.length > 0 && onClearAll && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onClearAll}
              data-testid="button-clear-all"
            >
              Clear All
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {notifications.length === 0 ? (
          <div className="text-center py-8">
            <img
              src={emptyNotificationsImage}
              alt="No notifications"
              className="w-48 h-48 mx-auto mb-4 opacity-50"
            />
            <p className="text-muted-foreground">No notifications yet</p>
            <p className="text-sm text-muted-foreground mt-1">
              You'll see updates here when buses are approaching
            </p>
          </div>
        ) : (
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {notifications.map((notification) => (
              <div
                key={notification.id}
                className={`border-l-4 ${getPriorityColor(notification.priority!)} bg-card hover-elevate rounded-md p-3 ${
                  !notification.read ? "bg-accent/50" : ""
                }`}
                data-testid={`notification-${notification.id}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-lg">{getTypeIcon(notification.type)}</span>
                      <span className="font-medium text-sm">
                        {notification.type.charAt(0).toUpperCase() + notification.type.slice(1)}
                      </span>
                      {!notification.read && (
                        <Badge variant="secondary" className="text-xs">New</Badge>
                      )}
                    </div>
                    <p className="text-sm" data-testid={`text-message-${notification.id}`}>
                      {notification.message}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {formatDistanceToNow(new Date(notification.timestamp), { addSuffix: true })}
                    </p>
                  </div>
                  {onDismiss && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      onClick={() => onDismiss(notification.id)}
                      data-testid={`button-dismiss-${notification.id}`}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
