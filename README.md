# שלד pipeline אוטומטי

אפיון ← משימות ← בדיקות קבלה ← קוד ← סקירה ← מיזוג ← המשימה הבאה.

## התקנה (פעם אחת לכל פרויקט)

1. להעתיק את התיקייה, להריץ `git init` ולדחוף למאגר GitHub. ענף ראשי: `main`.
2. Settings ← Secrets and variables ← Actions:
   - `CLAUDE_CODE_OAUTH_TOKEN`: טוקן מהפקודה `claude setup-token` (מנוי בתשלום). ההרצות צורכות ממכסת המנוי.
   - `PIPELINE_TOKEN`: fine-grained token למאגר הזה בלבד, עם כתיבה ל-Contents, Pull requests, Issues ו-Actions.
3. Settings ← General: להפעיל Allow auto-merge.
4. להגן על `main`: חובה PR, ובדיקות חובה `verify` ו-`review`.
   **בלי זה קוד עלול להתמזג בלי בדיקה.** במאגר פרטי נדרשת תוכנית GitHub בתשלום.

## עבודה

1. לאפיין: `claude` ואז `/spec-interview`.
2. לפרק למשימות: `claude --agent planner`.
3. לבדוק: `npm run check-spec`.
4. לדחוף ל-`main` דרך PR. מכאן התור מתקדם לבד.

## משימה חסומה

נפתח issue בשם `blocked: TASK-NNN`. לניסיון חוזר: לתקן את הסיבה, לסגור את ה-PR ולמחוק את הענף (אם קיימים),
לסגור את ה-issue ולהריץ את `schedule-next` מלשונית Actions.

## מגבלות

- בדיקות הקבלה בודקות לוגיקה ומסד נתונים, לא מסכים בדפדפן.
- קוד שהסוכן כתב רץ ב-runner באותו job שבו נמצאים המפתחות. `guard.mjs` מגן על הקבצים, לא על הסודות.
  לכן: טוקן שמבטלים מיד בחשד לדליפה, token למאגר אחד, ובלי שום סוד של ייצור.
- אין פריסה לייצור, פורטל או התראות ללקוח.
