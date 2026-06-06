import {
  BsGridFill,
  BsPeopleFill,
  BsPersonBadgeFill,
  BsBookFill,
  BsCollectionFill,
  BsCalendarWeekFill,
  BsCreditCardFill,
  BsHouseDoorFill,
} from "react-icons/bs";

export const menuItems = [
  {
    type: "item",
    label: "Dashboard",
    icon: BsGridFill,
    path: "/dashboard",
    roles: ["superadmin", "admin", "staff"],
  },
  {
    type: "item",
    label: "Student",
    icon: BsPeopleFill,
    path: "/students",
    roles: ["superadmin", "admin", "teacher", "staff"],
  },
  {
    type: "item",
    label: "Teacher",
    icon: BsPersonBadgeFill,
    path: "/teachers",
    roles: ["superadmin", "admin", "staff"],
  },
  {
    type: "item",
    label: "Course",
    icon: BsBookFill,
    path: "/courses",
    roles: ["superadmin", "admin", "teacher", "student", "staff"],
  },
  {
    type: "item",
    label: "Class",
    icon: BsCollectionFill,
    path: "/classes",
    roles: ["superadmin", "admin", "teacher", "student", "staff"],
  },
  {
    type: "item",
    label: "Room",
    icon: BsHouseDoorFill,
    path: "/rooms",
    roles: ["superadmin", "admin", "staff"],
  },
  {
    type: "item",
    label: "Schedule",
    icon: BsCalendarWeekFill,
    path: "/schedules",
    roles: ["superadmin", "admin", "teacher", "student", "staff"],
  },
  {
    type: "item",
    label: "Enrollment",
    icon: BsCreditCardFill,
    path: "/enrollments",
    roles: ["superadmin", "admin", "student", "staff"],
  },
];
