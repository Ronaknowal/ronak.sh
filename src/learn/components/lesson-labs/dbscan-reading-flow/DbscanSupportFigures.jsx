import React,{useState} from 'react';
import {trailProvider,rankedSupport} from '../../../data/dbscan-reading-flow/dbscan-geometry-models.mjs';
import {Figure,LineDots,NumericControl,Table,number} from './DbscanDrawingPrimitives.jsx';

function SortedDistances({position,minimum}) {
  const values=trailProvider.rankedDistances(position),id=trailProvider.observations[position].id,chosen=values[minimum-1];
  return <section><h4>Distances from {id}, in sorted order</h4>
    <LineDots items={values.map((row,i)=>({x:row.distance,text:row.id,role:row.distance<=1?'core':'context',group:0,selected:i===minimum-1,title:`rank ${i+1}: ${row.id} at distance ${number(row.distance)}`}))} domain={[0,5]} cuts={[{x:1,text:'ε = 1'}]} label={`All ten distances from ${id} on one ruler from 0 to 5; rank ${minimum} is ${chosen.id} at ${number(chosen.distance)}`}/>
  </section>;
}

function D10() {
  const [minimum,setMinimum]=useState(4),radii=rankedSupport(trailProvider,minimum);
  return <Figure id="D10" sentence={`Self-inclusive rank ${minimum}: D needs radius ${number(radii[3].value)} and I needs ${number(radii[8].value)}. With ε = 1 fixed, D is ${radii[3].value<=1?'core':'not core'} and I is ${radii[8].value<=1?'core':'not core'}. Filled dots lie within ε; the amber ring marks rank ${minimum}. Tied rows share one position and one label.`} after={<div className="db-pair">{[3,8].map(position=><Table key={position} caption={`${trailProvider.observations[position].id}: every rank, self and ties included`} headers={['Rank','ID','Distance','Rank m?']} rows={trailProvider.rankedDistances(position).map((row,i)=>[i+1,row.id,number(row.distance),i===minimum-1?'yes':''])}/>)}</div>}>
    <SortedDistances position={3} minimum={minimum}/><SortedDistances position={8} minimum={minimum}/>
    <NumericControl label="Self-inclusive rank m (radius stays 1)" value={minimum} onChange={setMinimum} min={1} max={10} onReset={()=>setMinimum(4)} resetValue={4}/>
  </Figure>;
}

export const supportDrawings={D10};
