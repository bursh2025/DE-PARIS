"use client";

import { useEffect, useState } from "react";
import Icon from "./Icon";

const minskDay = new Intl.DateTimeFormat("en-US", {
  timeZone: "Europe/Minsk", weekday: "short",
});

export default function Hours({ en }) {
  const [day, setDay] = useState(null);
  useEffect(() => {
    const update = () => setDay(minskDay.format(new Date()));
    update();
    const timer = setInterval(update, 60000);
    return () => clearInterval(timer);
  }, []);
  const weekend = day === "Sat" || day === "Sun";
  return (
    <div className="cover-hours">
      <button type="button" popoverTarget="weekly-hours">
        <Icon name="clock" />
        {day ? <>{en ? "Today" : "Сегодня"} {weekend ? "10" : "12"}:00–00:00</> : (en ? "Hours" : "Часы работы")}
        <Icon name="chevron" />
      </button>
      <div id="weekly-hours" popover="auto">
        <p>{en ? "Opening hours · Minsk" : "Часы работы · Минск"}</p>
        <dl>
          <div><dt>{en ? "Mon–Fri" : "Пн–Пт"}</dt><dd>12:00–00:00</dd></div>
          <div><dt>{en ? "Sat–Sun" : "Сб–Вс"}</dt><dd>10:00–00:00</dd></div>
        </dl>
      </div>
    </div>
  );
}
