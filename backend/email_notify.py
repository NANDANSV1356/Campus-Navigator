"""Email notifications for Campus Navigator announcements.

When a teacher posts an announcement, the backend mails the class
representative (CR) of that exact class (same semester / section /
branch filter as GET /api/notifications). Student mailboxes are
admission-order based and not collected, so the CR receives the mail
and forwards it to the class; every student still gets the in-app
notification. The site shows the announcement, the mail is the CR's
extra copy to forward.

Setup (in backend/.env — never commit .env):
    SMTP_HOST=smtp.gmail.com
    SMTP_PORT=587
    SMTP_USER=<sender Gmail address>
    SMTP_PASSWORD=<Gmail APP password, 16 characters — NOT the Gmail password>
    SMTP_FROM=<same as SMTP_USER, optional>

Gmail: turn on 2-Step Verification, then create the app password at
Google Account > Security > App passwords. Free Gmail sends ~500
mails/day; one announcement is one mail to the class CR. Mails may
land in Spam at first.

Privacy: one mail per CR (To = that CR only). Addresses are never put
in To/Cc/Bcc of a shared mail.

Safety: if mail is not configured, or sending fails, the announcement
is STILL saved and shown in the app — mail never blocks posting.
The caller gets {"sent": n, "failed": n, "configured": bool} to show
the teacher what happened.
"""
import os
import smtplib
from email.message import EmailMessage

TYPE_LABEL = {
    "extra_class": "Extra class",
    "cancellation": "Cancellation",
    "room_change": "Room change",
    "general": "Announcement",
}


def mail_configured() -> bool:
    """True only when a sender mailbox is actually set up."""
    return bool(os.getenv("SMTP_USER") and os.getenv("SMTP_PASSWORD"))


def _smtp_settings():
    return {
        "host": os.getenv("SMTP_HOST", "smtp.gmail.com"),
        "port": int(os.getenv("SMTP_PORT", "587")),
        "user": os.getenv("SMTP_USER", ""),
        "password": os.getenv("SMTP_PASSWORD", ""),
        "from_addr": os.getenv("SMTP_FROM") or os.getenv("SMTP_USER", ""),
    }


def build_message(to_email, *, title, message, type_, semester, section,
                  branch, faculty_name, location_name=None):
    """One plain-text mail for one student. No HTML, no tracking."""
    label = TYPE_LABEL.get(type_, "Announcement")
    group = f"Sem {semester} • Sec {section}" + (f" • {branch}" if branch else "")
    subject = f"[Campus Navigator] {label}: {title}"
    lines = [
        f"{label} — {title}",
        "",
        message,
        "",
        f"For: {group}",
        f"Posted by: {faculty_name or 'Faculty'}",
    ]
    if location_name:
        lines.append(f"Place: {location_name} (open the announcement in Campus Navigator and tap Navigate for the route)")
    lines += [
        "",
        "You got this mail because you are the class representative (CR)",
        "for this class. Please forward it to your class. The same",
        "announcement is also in Campus Navigator > Notifications.",
    ]
    msg = EmailMessage()
    msg["Subject"] = subject
    msg["From"] = _smtp_settings()["from_addr"]
    msg["To"] = to_email
    msg.set_content("\n".join(lines))
    return msg


def send_announcement_emails(recipients, *, title, message, type_,
                             semester, section, branch, faculty_name,
                             location_name=None):
    """Mail `recipients` (list of email strings), one mail each.

    Returns {"sent": int, "failed": int, "configured": bool}.
    Never raises — a mail failure must never break posting.
    """
    recipients = sorted({r.strip() for r in recipients if r and r.strip()})
    if not recipients:
        return {"sent": 0, "failed": 0, "configured": mail_configured()}
    if not mail_configured():
        print("[mail] not configured (SMTP_USER / SMTP_PASSWORD missing) — "
              f"skipped mailing {len(recipients)} CR(s)")
        return {"sent": 0, "failed": 0, "configured": False}
    settings = _smtp_settings()
    sent, failed = 0, 0
    try:
        with smtplib.SMTP(settings["host"], settings["port"], timeout=10) as smtp:
            smtp.starttls()
            smtp.login(settings["user"], settings["password"])
            for to_email in recipients:
                try:
                    smtp.send_message(build_message(
                        to_email, title=title, message=message, type_=type_,
                        semester=semester, section=section, branch=branch,
                        faculty_name=faculty_name, location_name=location_name))
                    sent += 1
                except Exception as exc:  # one bad address must not stop the rest
                    failed += 1
                    print(f"[mail] failed for {to_email}: {exc}")
    except Exception as exc:
        print(f"[mail] SMTP connection/login failed: {exc}")
        return {"sent": sent, "failed": len(recipients) - sent, "configured": True}
    print(f"[mail] announcement '{title}': sent {sent}, failed {failed}")
    return {"sent": sent, "failed": failed, "configured": True}
