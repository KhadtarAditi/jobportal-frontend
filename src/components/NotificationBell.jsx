import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Bell,
  Gift,
  CalendarDays,
  BriefcaseBusiness,
  ArrowRight,
  X,
} from "lucide-react";

import {
  Link,
  useLocation,
} from "react-router-dom";

import useAuth from "../hooks/useAuth";
import useJobs from "../hooks/useJobs";


function getIcon(type) {

  const value = String(type || "").toLowerCase();

  if (value.includes("offer")) return Gift;

  if (value.includes("interview")) return CalendarDays;

  if (value.includes("application")) {
    return BriefcaseBusiness;
  }

  return Bell;
}


export default function NotificationBell() {

  const { isCandidate, currentUser } = useAuth();

  const { database } = useJobs();

  const location = useLocation();

  const wrapperRef = useRef(null);
  const buttonRef = useRef(null);

  const [openKey, setOpenKey] = useState(null);

  const open = openKey === location.key;

  const prefix = isCandidate
    ? "/candidate"
    : "/recruiter";

  const notifications = (database?.notifications || [])
    .filter(
      (item) =>
        item.user_id === currentUser?.user_id
    )
    .sort((a, b) =>
      String(b.created_at).localeCompare(
        String(a.created_at)
      )
    );

  const unread = notifications.filter(
    (item) => !item.is_read
  ).length;


  useEffect(() => {

    if (!open) return;

    function handleOutside(event) {

      if (!wrapperRef.current?.contains(event.target)) {
        setOpenKey(null);
      }

    }

    function handleKeyboard(event) {

      if (event.key === "Escape") {
        setOpenKey(null);
        buttonRef.current?.focus();
      }

    }

    document.addEventListener(
      "pointerdown",
      handleOutside
    );

    document.addEventListener(
      "keydown",
      handleKeyboard
    );

    return () => {

      document.removeEventListener(
        "pointerdown",
        handleOutside
      );

      document.removeEventListener(
        "keydown",
        handleKeyboard
      );

    };

  }, [open]);


  return (

    <div ref={wrapperRef} className="relative">

      <button
        ref={buttonRef}
        type="button"
        aria-label={`${unread} unread notifications`}
        aria-expanded={open}
        aria-controls="notification-preview"
        onClick={() =>
          setOpenKey(open ? null : location.key)
        }
        className="relative p-2 rounded-xl text-[#795478] hover:bg-[#E8DFF5]"
      >

        <Bell size={23} />

        {unread > 0 && (

          <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-red-500 text-white text-xs grid place-items-center">

            {unread > 99 ? "99+" : unread}

          </span>

        )}

      </button>


      {open && (

        <section
          id="notification-preview"
          aria-label="Notification preview"
          className="fixed left-3 right-3 top-20 sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-3 sm:w-96 z-50 bg-white/95 backdrop-blur-xl rounded-2xl border border-[#E8DFF5] shadow-xl overflow-hidden motion-safe:animate-[jp-fade-up_250ms_ease]"
        >

          <div className="flex items-center justify-between p-5 border-b border-[#E8DFF5]">

            <div>

              <h3 className="font-semibold text-[#382C3B]">

                Notifications

              </h3>

              <p className="text-xs text-[#796A79]">

                {unread} unread

              </p>

            </div>

            <button
              type="button"
              aria-label="Close notifications"
              onClick={() => {
                setOpenKey(null);
                buttonRef.current?.focus();
              }}
              className="p-2 rounded-lg hover:bg-[#E8DFF5]"
            >

              <X size={18} />

            </button>

          </div>


          <div className="max-h-[55vh] overflow-y-auto">

            {notifications.length === 0 ? (

              <div className="p-8 text-center text-[#796A79]">

                <Bell
                  size={32}
                  className="mx-auto mb-3 text-[#B58BB9]"
                />

                No notifications to display.

              </div>

            ) : (

              notifications.slice(0, 5).map((item) => {

                const Icon = getIcon(
                  item.notification_type
                );

                return (

                  <div
                    key={item.notification_id}
                    className={`flex items-start gap-3 p-4 border-b border-[#E8DFF5] ${
                      item.is_read
                        ? "bg-white"
                        : "bg-[#FFF8FA]"
                    }`}
                  >

                    <div className="bg-[#F4DCE5] p-3 rounded-xl text-[#795478] shrink-0">

                      <Icon size={19} />

                    </div>

                    <div className="min-w-0 flex-1">

                      <p className="font-semibold text-sm break-words">

                        {item.title || "Notification"}

                      </p>

                      <p className="text-sm text-[#796A79] mt-1 break-words">

                        {item.message}

                      </p>

                      <p className="mt-2 text-xs text-[#796A79]">

                        {item.created_at?.slice(0, 10)}

                      </p>

                    </div>

                    {!item.is_read && (

                      <span
                        aria-label="Unread"
                        className="w-2 h-2 mt-2 rounded-full bg-[#795478] shrink-0"
                      />

                    )}

                  </div>

                );

              })

            )}

          </div>

          <Link
            to={`${prefix}/notifications`}
            onClick={() => setOpenKey(null)}
            className="flex items-center justify-center gap-2 p-4 text-sm font-semibold text-[#795478] hover:bg-[#E8DFF5]"
          >

            View all notifications

            <ArrowRight size={16} />

          </Link>

        </section>

      )}

    </div>

  );

}