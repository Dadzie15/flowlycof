"use client";

import { useState, type CSSProperties } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { menu } from "@/lib/content";

/** The menu card: shadcn Tabs (keyboard arrows, Home/End, ARIA roles) styled with the FlowlyCof system. */
export function MenuBoard() {
  const [value, setValue] = useState(menu[0].id);
  const index = menu.findIndex((m) => m.id === value);

  return (
    <Tabs value={value} onValueChange={(v) => setValue(String(v))} className="menu-tabs">
      <TabsList className="tabs" activateOnFocus aria-label="Menu categories" style={{ "--tab-index": index } as CSSProperties}>
        {menu.map((m) => (
          <TabsTrigger key={m.id} value={m.id} className="tabs__tab">
            {m.label}
          </TabsTrigger>
        ))}
        <span className="tabs__indicator" aria-hidden="true" />
      </TabsList>

      {menu.map((m) => (
        <TabsContent key={m.id} value={m.id} className="tabs__panel">
          <ul className="menu-list">
            {m.items.map((item) => (
              <li key={item.name}>
                <div>
                  <h3>{item.name}</h3>
                  <p>{item.description}</p>
                </div>
                <span>{item.price}</span>
              </li>
            ))}
          </ul>
        </TabsContent>
      ))}
    </Tabs>
  );
}
