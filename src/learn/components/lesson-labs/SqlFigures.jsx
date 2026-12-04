import { sqlSensors, sqlReadings, joinModel } from "../../data/sql-models.js";
import { RelationshipDrawing, QueryStagesDrawing, FilterPlacementDrawings, AggregationDrawing } from "./SqlDrawings.jsx";

/* Static figures for the SQL lesson. Each sits in the reading flow without a frame or title; the
 * lesson's prose gives the lead sentence before it and walks through it afterwards. */

export function SqlRelationshipDiagram() {
  return <figure className="sqd-figure" data-figure="sql-relationship">
    <RelationshipDrawing sensors={sqlSensors} readings={sqlReadings} />
  </figure>;
}

export function SqlQueryStagesFigure() {
  return <figure className="sqd-figure" data-figure="sql-query-stages">
    <QueryStagesDrawing readings={sqlReadings} threshold={20} />
  </figure>;
}

export function SqlFilterPlacementFigure() {
  const on = joinModel({ join: "left", cutoff: 0, placement: "on" });
  const where = joinModel({ join: "left", cutoff: 0, placement: "where" });
  return <figure className="sqd-figure" data-figure="sql-filter-placement">
    <FilterPlacementDrawings sensors={sqlSensors} readings={sqlReadings} cutoff={0} on={on} where={where} />
  </figure>;
}

/** The cutoff-10 joined rows grouped per sensor, with the counts and mean the feature query computes. */
export function sqlAggregationGroups(cutoff = 10) {
  const model = joinModel({ join: "left", cutoff, placement: "on" });
  return model.grouped.map(g => {
    const pairs = model.pairs.filter(p => p.sensor.id === g.id);
    const values = pairs.map(p => p.reading?.value).filter(v => v !== null && v !== undefined);
    return { id: g.id, rows: pairs.map(p => ({ id: p.reading ? p.reading.id : null, value: p.reading ? p.reading.value : null })), readings: g.readings, measured: g.measured, sum: values.reduce((a, b) => a + b, 0), mean: g.mean };
  });
}

export function SqlAggregationFigure() {
  return <figure className="sqd-figure" data-figure="sql-aggregation">
    <AggregationDrawing groups={sqlAggregationGroups(10)} />
  </figure>;
}
