import { ObjectDrawing, Box, Row, DictLabel, Names, Cells, ArrowKey } from "./oop-drawing.jsx";

const AREAS = {
  side: `"nM bm" ". oA" ". lA" ". cls" "nB oB" ". lB"`,
  stack: `"nM" "bm" "oA" "lA" "cls" "nB" "oB" "lB"`,
};

function Instance({ id, name }) {
  return <Box node={`obj${id}`} area={`o${id}`} tone={id === "A" ? "a" : "b"} title={`instance ${id}`}>
    <Row link k="__class__" port={`p${id}class`} />
    <DictLabel />
    <Row k="name" v={`'${name}'`} />
    <Row k="values" port={`p${id}values`} />
  </Box>;
}

export function BoundMethodRetentionFigure() {
  return <figure className="oop-figure" data-python-figure="bound-method">
    <ObjectDrawing label="add_to_morning refers to a bound method object. Its __func__ refers to the add function stored in class ReadingLog and its __self__ refers to instance A, whose list holds 18. The names morning and evening both refer to instance B, whose list is empty."
      layouts={["side", "stack"]} areas={AREAS}
      arrows={layout => {
        const stack = layout === "stack";
        const name = (from, to) => ({ from, to, fromSide: stack ? "bottom" : "right", toSide: stack ? "top" : "left" });
        return [
          name("n-saved", "bm"), name("n-morning", "objB"), name("n-evening", "objB"),
          { from: "pfunc", to: "cls-add", fromSide: "right", toSide: "right", active: true },
          { from: "pself", to: "objA", fromSide: "right", toSide: "right", toAt: 0.08, active: true },
          { from: "pAvalues", to: "listA", fromSide: "right", toSide: "right" },
          { from: "pBvalues", to: "listB", fromSide: "right", toSide: "right" },
          { from: "pAclass", to: "cls", kind: "class", fromSide: "right", toSide: "right", toAt: 0.14, muted: true },
          { from: "pBclass", to: "cls", kind: "class", fromSide: "right", toSide: "right", toAt: 0.86, muted: true },
        ];
      }}
      after={<ArrowKey items={[["ref", "solid: refers to"], ["class", "dashed: __class__"]]} />}>
      {layout => <>
        <Names area="nM" stack={layout === "stack"} names={[{ id: "n-saved", text: "add_to_morning" }]} />
        <Box node="bm" area="bm" tone="n" title="bound method" active>
          <Row k="__func__" port="pfunc" active />
          <Row k="__self__" port="pself" active />
        </Box>
        <Instance id="A" name="morning" />
        <Box node="listA" area="lA" tone="a" title="list A"><div className="oopd-list-body"><Cells values={[18]} fresh={0} /></div></Box>
        <Box node="cls" area="cls" tone="c" title="class ReadingLog">
          <DictLabel />
          {["__init__", "add", "mean"].map(method => <Row key={method} node={`cls-${method}`} k={method} v="function" active={method === "add"} />)}
        </Box>
        <Names area="nB" stack={layout === "stack"} names={[{ id: "n-morning", text: "morning" }, { id: "n-evening", text: "evening" }]} />
        <Instance id="B" name="evening" />
        <Box node="listB" area="lB" tone="b" title="list B"><div className="oopd-list-body"><Cells values={[]} /></div></Box>
      </>}
    </ObjectDrawing>
  </figure>;
}
