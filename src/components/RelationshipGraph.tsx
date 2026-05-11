import { useEffect, useRef } from "react";
import * as d3 from "d3";
import { Character, Relationship } from "../types";

interface Props {
  characters: Character[];
  relationships: Relationship[];
}

export default function RelationshipGraph({ characters, relationships }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || characters.length === 0) return;

    const width = svgRef.current.clientWidth;
    const height = 500;
    
    // Clear previous graph
    d3.select(svgRef.current).selectAll("*").remove();

    const svg = d3.select(svgRef.current)
      .attr("viewBox", [0, 0, width, height]);

    const formattedLinks = relationships.map(r => ({
      ...r,
      source: r.sourceId,
      target: r.targetId
    }));

    const simulation = d3.forceSimulation(characters as any)
      .force("link", d3.forceLink(formattedLinks as any).id((d: any) => d.id).distance(150))
      .force("charge", d3.forceManyBody().strength(-300))
      .force("center", d3.forceCenter(width / 2, height / 2))
      .force("collision", d3.forceCollide().radius(60));

    // Links
    const link = svg.append("g")
      .attr("stroke", "#E5E7EB")
      .attr("stroke-opacity", 0.6)
      .selectAll("line")
      .data(formattedLinks)
      .join("line")
      .attr("stroke-width", 2);

    // Nodes
    const node = svg.append("g")
      .selectAll("g")
      .data(characters)
      .join("g")
      .call(drag(simulation) as any);

    // Circles for nodes
    node.append("circle")
      .attr("r", 25)
      .attr("fill", (d: any) => d.role === "Protagonist" ? "#EA580C" : "#FFFFFF")
      .attr("stroke", "#EA580C")
      .attr("stroke-width", 2);

    // Labels
    node.append("text")
      .attr("dy", 40)
      .attr("text-anchor", "middle")
      .attr("font-size", "10px")
      .attr("font-weight", "600")
      .attr("fill", "#111827")
      .text(d => d.name);

    // Relationship type labels on links
    const linkText = svg.append("g")
      .selectAll("text")
      .data(formattedLinks)
      .join("text")
      .attr("font-size", "8px")
      .attr("fill", "#9CA3AF")
      .attr("text-anchor", "middle")
      .text(d => d.type);

    simulation.on("tick", () => {
      link
        .attr("x1", (d: any) => d.source.x)
        .attr("y1", (d: any) => d.source.y)
        .attr("x2", (d: any) => d.target.x)
        .attr("y2", (d: any) => d.target.y);

      node
        .attr("transform", (d: any) => `translate(${d.x},${d.y})`);
        
      linkText
        .attr("x", (d: any) => (d.source.x + d.target.x) / 2)
        .attr("y", (d: any) => (d.source.y + d.target.y) / 2);
    });

    function drag(simulation: any) {
      function dragstarted(event: any) {
        if (!event.active) simulation.alphaTarget(0.3).restart();
        event.subject.fx = event.subject.x;
        event.subject.fy = event.subject.y;
      }

      function dragged(event: any) {
        event.subject.fx = event.x;
        event.subject.fy = event.y;
      }

      function dragended(event: any) {
        if (!event.active) simulation.alphaTarget(0);
        event.subject.fx = null;
        event.subject.fy = null;
      }

      return d3.drag()
        .on("start", dragstarted)
        .on("drag", dragged)
        .on("end", dragended);
    }
  }, [characters, relationships]);

  return (
    <div className="w-full bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-sm relative">
      <div className="absolute top-4 left-6 z-10">
        <h4 className="text-sm font-semibold text-gray-900">Connections Map</h4>
        <p className="text-[10px] text-gray-400 font-mono tracking-widest uppercase">Interactive Graph</p>
      </div>
      <svg ref={svgRef} className="w-full h-[500px]" />
    </div>
  );
}
