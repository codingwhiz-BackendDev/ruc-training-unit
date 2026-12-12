import { rebalanceProgrammeAction, saveClassAction } from "@/app/admin/actions";
import { SubmitButton } from "@/components/portal/submit-button";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  CLASS_START_TIME,
  PROGRAMME_IDS,
  PROGRAMME_LABELS,
} from "@/lib/portal/constants";

import type { ClassRow } from "@/lib/portal/types";

type ClassesManagerProps = {
  classes: ClassRow[];
  allocatedByClass: Record<string, number>;
};

export function ClassesManager({
  classes,
  allocatedByClass,
}: ClassesManagerProps) {
  return (
    <section
      id="classes"
      aria-labelledby="classes-heading"
      className="scroll-mt-8 space-y-6"
    >
      <div>
        <h2 id="classes-heading" className="text-2xl font-semibold">
          Classes
        </h2>
        <p className="text-sm text-muted-foreground">
          Adjust venues, times and capacity. Rebalancing spreads students evenly
          and reorders the waiting list by registration date.
        </p>
      </div>

      {PROGRAMME_IDS.map((programmeId) => {
        const programmeClasses = classes.filter(
          (classRow) => classRow.programme_id === programmeId,
        );
        return (
          <div key={programmeId} className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-display text-xl font-semibold">
                {PROGRAMME_LABELS[programmeId]}
              </h3>
              <form action={rebalanceProgrammeAction}>
                <input type="hidden" name="programme_id" value={programmeId} />
                <Button type="submit" variant="outline" size="sm">
                  Rebalance programme
                </Button>
              </form>
            </div>

            {programmeClasses.map((classRow) => {
              const allocated = allocatedByClass[classRow.id] ?? 0;
              const fieldId = (field: string) => `${classRow.id}-${field}`;
              return (
                <Card key={classRow.id}>
                  <CardHeader>
                    <CardTitle>{classRow.name}</CardTitle>
                    <CardDescription>
                      {allocated} of {classRow.capacity} seats allocated
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <form
                      action={saveClassAction}
                      className="grid gap-4 md:grid-cols-2 xl:grid-cols-5"
                    >
                      <input
                        type="hidden"
                        name="class_id"
                        value={classRow.id}
                      />
                      <div className="space-y-2 xl:col-span-2">
                        <Label htmlFor={fieldId("name")}>Name</Label>
                        <Input
                          id={fieldId("name")}
                          name="name"
                          defaultValue={classRow.name}
                          required
                          minLength={2}
                          maxLength={80}
                        />
                      </div>
                      <div className="space-y-2 xl:col-span-2">
                        <Label htmlFor={fieldId("venue")}>Venue</Label>
                        <Input
                          id={fieldId("venue")}
                          name="venue"
                          defaultValue={classRow.venue}
                          required
                          minLength={2}
                          maxLength={120}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor={fieldId("start_time")}>
                          Start time
                        </Label>
                        <Input
                          id={fieldId("start_time")}
                          name="start_time"
                          type="time"
                          value={CLASS_START_TIME}
                          readOnly
                          aria-describedby={`${fieldId("start_time")}-hint`}
                          required
                        />
                        <p
                          id={`${fieldId("start_time")}-hint`}
                          className="text-xs text-muted-foreground"
                        >
                          All classes meet at 6:45 AM.
                        </p>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor={fieldId("capacity")}>Capacity</Label>
                        <Input
                          id={fieldId("capacity")}
                          name="capacity"
                          type="number"
                          min={1}
                          max={500}
                          defaultValue={classRow.capacity}
                          required
                        />
                      </div>
                      <div className="flex items-center gap-3 self-end">
                        <input
                          id={fieldId("is_active")}
                          name="is_active"
                          type="checkbox"
                          defaultChecked={classRow.is_active}
                          className="size-4 accent-primary"
                        />
                        <Label htmlFor={fieldId("is_active")}>Active</Label>
                      </div>
                      <div className="md:col-span-2 xl:col-span-5 flex justify-end">
                        <SubmitButton size="sm" pendingLabel="Saving...">
                          Save class
                        </SubmitButton>
                      </div>
                    </form>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        );
      })}
    </section>
  );
}
