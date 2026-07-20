import React, { useState } from "react";
import { 
  Calculator, Plus, CheckCircle, HelpCircle, HardHat, Package, Sheet, Layers, Paintbrush, 
  Droplet, Pipette, FlameKindling, Building, Hammer, Settings, Compass, HelpCircle as InfoIcon
} from "lucide-react";
import { Material } from "../types";

interface TakeoffTabProps {
  materials: Material[];
  setMaterials: React.Dispatch<React.SetStateAction<Material[]>>;
}

interface TakeoffItem {
  id: string;
  name: string;
  qty: number;
  unit: string;
  category: string;
}

export function TakeoffTab({ materials, setMaterials }: TakeoffTabProps) {
  const [selectedCat, setSelectedCat] = useState("forro");
  const [title, setTitle] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Common dynamic inputs state
  const [numVal1, setNumVal1] = useState<number>(10); // Area / Qty
  const [numVal2, setNumVal2] = useState<number>(3);  // Perimeter / Height / Thickness
  const [numVal3, setNumVal3] = useState<number>(0);  // Custom / Extras
  const [textVal1, setTextVal1] = useState<string>("Drywall"); // Sub-type
  const [textVal2, setTextVal2] = useState<string>("Aramado"); // Structure

  const categories = [
    { id: "forro", name: "Forro de Drywall / PVC", icon: Layers },
    { id: "parede", name: "Parede de Drywall / Gesso", icon: Sheet },
    { id: "cobertura", name: "Cobertura (Telhado)", icon: Compass },
    { id: "laje", name: "Laje Pré-moldada", icon: Layers },
    { id: "piso_granilite", name: "Piso Granilite", icon: Settings },
    { id: "pintura", name: "Pintura Completa", icon: Paintbrush },
    { id: "hidraulica", name: "Hidráulica (Água)", icon: Droplet },
    { id: "sanitario", name: "Sanitário (Esgoto)", icon: Droplet },
    { id: "loucas", name: "Louças e Metais", icon: Pipette },
    { id: "reboco", name: "Reboco / Argamassa", icon: Hammer },
    { id: "alvenaria", name: "Alvenaria (Paredes/Muro)", icon: Building },
    { id: "sapatas", name: "Sapatas / Fundação", icon: HardHat },
    { id: "vigas", name: "Vigas Estruturais", icon: HardHat },
    { id: "pilares", name: "Pilares Estruturais", icon: HardHat },
    { id: "contrapiso", name: "Contrapiso", icon: Layers },
    { id: "porcelanato", name: "Porcelanato / Cerâmica", icon: Package },
    { id: "eletrica", name: "Elétrica (Infra/Cabos)", icon: Settings },
  ];

  // Logic to calculate material list based on selected category and inputs
  const calculateMaterials = (): TakeoffItem[] => {
    const list: TakeoffItem[] = [];

    switch (selectedCat) {
      case "forro": {
        const area = numVal1;
        const linear = numVal2;
        const soltura = numVal3; // cm
        const isDrywall = textVal1 === "Drywall";
        
        if (isDrywall) {
          const plates = Math.ceil((area * 1.05) / 2.88);
          list.push(
            { id: "f1", name: `Placa de Drywall Standard (1.20x2.40m)`, qty: plates, unit: "un", category: "Forro" },
            { id: "f2", name: `Perfil Canaleta F530 (3m)`, qty: Math.ceil((area * 1.2 + linear * 1.1) / 3), unit: "un", category: "Forro" },
            { id: "f3", name: `Perfil Cantoneira L (3m)`, qty: Math.ceil((linear * 1.05) / 3), unit: "un", category: "Forro" },
            { id: "f4", name: `Parafuso Drywall GN25 (100un)`, qty: Math.ceil((area * 15) / 100), unit: "cx", category: "Forro" },
            { id: "f5", name: `Massa de Rejunte Drywall`, qty: parseFloat((area * 0.5).toFixed(1)), unit: "kg", category: "Forro" },
            { id: "f6", name: `Fita de Papel Microperfurada (150m)`, qty: Math.ceil((area * 1.5) / 150), unit: "rl", category: "Forro" },
            { id: "f7", name: `Regulador Presilha Metálica`, qty: Math.ceil(area * 1.2), unit: "un", category: "Forro" },
            { id: "f8", name: `Arame Galvanizado nº 18`, qty: parseFloat((area * 1.5).toFixed(1)), unit: "kg", category: "Forro" }
          );
        } else {
          // PVC
          list.push(
            { id: "f11", name: `Lâmina de Forro PVC Frisado (8mm x 20cm x 6m)`, qty: Math.ceil((area * 1.10) / 1.2), unit: "un", category: "Forro" },
            { id: "f12", name: `Perfil Arremate Moldura U PVC (6m)`, qty: Math.ceil((linear * 1.05) / 6), unit: "un", category: "Forro" },
            { id: "f13", name: `Perfil Metalon galvanizado 15x15 (3m)`, qty: Math.ceil((area * 1.3) / 3), unit: "un", category: "Forro" },
            { id: "f14", name: `Parafuso Autocunhante Cabeça Flangeada`, qty: Math.ceil(area * 12), unit: "un", category: "Forro" }
          );
        }
        break;
      }

      case "parede": {
        const area = numVal1;
        const faces = textVal1; // "Simples" or "Dupla"
        const facesMultiplier = faces === "Dupla" ? 4 : 2;
        const plates = Math.ceil((area * facesMultiplier * 1.05) / 2.88);
        
        list.push(
          { id: "p1", name: `Placa de Gesso Drywall ST 12.5mm`, qty: plates, unit: "un", category: "Alvenaria/Parede" },
          { id: "p2", name: `Guia Metálica Galvanizada 70mm (3m)`, qty: Math.ceil((area * 0.7) / 3), unit: "un", category: "Alvenaria/Parede" },
          { id: "p3", name: `Montante Metálico Galvanizado 70mm (3m)`, qty: Math.ceil((area * 2.0) / 3), unit: "un", category: "Alvenaria/Parede" },
          { id: "p4", name: `Parafuso GN25 e GN35 (100un)`, qty: Math.ceil((area * 25) / 100), unit: "cx", category: "Alvenaria/Parede" },
          { id: "p5", name: `Massa Pronta para Drywall (Saco 20kg)`, qty: Math.ceil((area * (faces === "Dupla" ? 1.0 : 0.6)) / 20), unit: "sc", category: "Alvenaria/Parede" },
          { id: "p6", name: `Fita de Junta de Papel (50m)`, qty: Math.ceil((area * 2.2) / 50), unit: "rl", category: "Alvenaria/Parede" }
        );
        break;
      }

      case "cobertura": {
        const area = numVal1;
        const tipo = textVal1; // "Cerâmica", "Fibrocimento", "Zinco"
        const incl = numVal2;  // %
        const areaInclinada = area * Math.sqrt(1 + Math.pow(incl / 100, 2));

        if (tipo === "Cerâmica") {
          list.push(
            { id: "c1", name: `Telha Cerâmica (tipo Portuguesa/Americana)`, qty: Math.ceil(areaInclinada * 16), unit: "un", category: "Cobertura" },
            { id: "c2", name: `Ripa de Madeira Cambará (m)`, qty: Math.ceil(areaInclinada * 3.2), unit: "m", category: "Cobertura" },
            { id: "c3", name: `Caibro de Madeira Cambará 5x6cm (m)`, qty: Math.ceil(areaInclinada * 1.5), unit: "m", category: "Cobertura" },
            { id: "c4", name: `Viga de Madeira Paraju 5x11cm (m)`, qty: Math.ceil(areaInclinada * 0.4), unit: "m", category: "Cobertura" },
            { id: "c5", name: `Prego Espiral para Telhado (kg)`, qty: parseFloat((areaInclinada * 0.15).toFixed(1)), unit: "kg", category: "Cobertura" }
          );
        } else if (tipo === "Fibrocimento") {
          list.push(
            { id: "c11", name: `Telha Fibrocimento Ondulada 6mm (2.44x1.10m)`, qty: Math.ceil(areaInclinada / 2.2), unit: "un", category: "Cobertura" },
            { id: "c12", name: `Parafuso Vedação com Arruela Metal/Borracha`, qty: Math.ceil(areaInclinada * 2.5), unit: "un", category: "Cobertura" },
            { id: "c13", name: `Caibro de Madeira de Apoio (m)`, qty: Math.ceil(areaInclinada * 1.2), unit: "m", category: "Cobertura" }
          );
        } else {
          list.push(
            { id: "c21", name: `Telha Metálica Trapezoidal de Zinco (m²)`, qty: Math.ceil(areaInclinada * 1.05), unit: "m²", category: "Cobertura" },
            { id: "c22", name: `Terça de Aço Perfil U Enrijecido (m)`, qty: Math.ceil(areaInclinada * 1.0), unit: "m", category: "Cobertura" },
            { id: "c23", name: `Parafuso Autobrocante para Telha Zinco`, qty: Math.ceil(areaInclinada * 3), unit: "un", category: "Cobertura" }
          );
        }
        break;
      }

      case "laje": {
        const area = numVal1;
        const tipo = textVal1; // "Cerâmica", "EPS", "Nervurada"
        const volConcreto = area * 0.05; // 5cm layer
        
        list.push(
          { id: "l1", name: `Vigota de Concreto Protendido (m)`, qty: Math.ceil(area * 1.2), unit: "m", category: "Laje" },
          { id: "l2", name: tipo === "Cerâmica" ? `Lajota Cerâmica de Enchimento` : `Placa de EPS para Laje (Lajota Isopor)`, qty: Math.ceil(area * (tipo === "Cerâmica" ? 13 : 2.8)), unit: "un", category: "Laje" },
          { id: "l3", name: `Tela de Aço Eletrosoldada Q92 (2.45x6m)`, qty: Math.ceil((area * 1.15) / 14.7), unit: "un", category: "Laje" },
          { id: "l4", name: `Pontalete de Escoramento de Madeira Eucalipto`, qty: Math.ceil(area * 0.8), unit: "un", category: "Laje" },
          { id: "l5", name: `Concreto Usinado FCK 25 MPa`, qty: parseFloat(volConcreto.toFixed(2)), unit: "m³", category: "Laje" }
        );
        break;
      }

      case "piso_granilite": {
        const area = numVal1;
        const espessura = numVal2; // cm
        const vol = area * (espessura / 100);
        list.push(
          { id: "g1", name: `Cimento Portland CP II-32 (Saco 50kg)`, qty: Math.ceil((vol * 400) / 50), unit: "sc", category: "Piso" },
          { id: "g2", name: `Pedrisco de Granilha Selecionada`, qty: Math.ceil(vol * 1200), unit: "kg", category: "Piso" },
          { id: "g3", name: `Junta de Dilatação Plástica de Latão (m)`, qty: Math.ceil(area * 1.5), unit: "m", category: "Piso" },
          { id: "g4", name: `Areia Média Lavada`, qty: parseFloat((vol * 0.4).toFixed(2)), unit: "m³", category: "Piso" },
          { id: "g5", name: `Cera Acrílica Alto Brilho`, qty: parseFloat((area * 0.15).toFixed(1)), unit: "L", category: "Piso" }
        );
        break;
      }

      case "pintura": {
        const area = numVal1;
        const demaos = numVal2;
        const isAcrilica = textVal1 === "Massa Acrílica";

        list.push(
          { id: "pt1", name: `Selador Acrílico de Parede (Balde 18L)`, qty: Math.ceil((area * 0.15) / 18), unit: "un", category: "Pintura" },
          { id: "pt2", name: isAcrilica ? `Massa Acrílica de Interior/Exterior (25kg)` : `Massa Corrida PVA Gesso/Reboco (25kg)`, qty: Math.ceil((area * demaos * 0.4) / 25), unit: "un", category: "Pintura" },
          { id: "pt3", name: `Tinta Acrílica Premium Fosco (Lata 18L)`, qty: Math.ceil((area * demaos * 0.15) / 18), unit: "un", category: "Pintura" },
          { id: "pt4", name: `Lixa Massa nº 150 e 220`, qty: Math.ceil(area * 0.12), unit: "un", category: "Pintura" },
          { id: "pt5", name: `Fita Crepe Protetora 24mm (rl 50m)`, qty: Math.ceil(area * 0.15), unit: "un", category: "Pintura" }
        );
        break;
      }

      case "hidraulica": {
        const pontos = numVal1;
        const tubo = numVal2; // m
        list.push(
          { id: "h1", name: `Tubo de PVC Soldável 25mm 3/4" (6m)`, qty: Math.ceil((tubo * 0.6) / 6), unit: "un", category: "Hidráulica" },
          { id: "h2", name: `Tubo de PVC Soldável 20mm 1/2" (6m)`, qty: Math.ceil((tubo * 0.4) / 6), unit: "un", category: "Hidráulica" },
          { id: "h3", name: `Kit Conexões (Joelhos/Te/Adaptadores) Variados`, qty: pontos * 4, unit: "un", category: "Hidráulica" },
          { id: "h4", name: `Adesivo Plástico para PVC (Frasco 175g)`, qty: Math.ceil(pontos * 0.05), unit: "un", category: "Hidráulica" },
          { id: "h5", name: `Fita Veda Rosca PTFE 18mm x 10m`, qty: Math.ceil(pontos * 0.2), unit: "rl", category: "Hidráulica" }
        );
        break;
      }

      case "sanitario": {
        const pontos = numVal1;
        const tubo = numVal2;
        list.push(
          { id: "s1", name: `Tubo de Esgoto de PVC 100mm (6m)`, qty: Math.ceil((tubo * 0.5) / 6), unit: "un", category: "Hidráulica" },
          { id: "s2", name: `Tubo de Esgoto de PVC 75mm (6m)`, qty: Math.ceil((tubo * 0.3) / 6), unit: "un", category: "Hidráulica" },
          { id: "s3", name: `Tubo de Esgoto de PVC 50mm (6m)`, qty: Math.ceil((tubo * 0.4) / 6), unit: "un", category: "Hidráulica" },
          { id: "s4", name: `Joelhos e Junções Esgoto Sanitário Variados`, qty: pontos * 3, unit: "un", category: "Hidráulica" },
          { id: "s5", name: `Caixa Sifonada com Grelha Branca`, qty: Math.ceil(pontos * 0.5), unit: "un", category: "Hidráulica" },
          { id: "s6", name: `Pasta Lubrificante para Tubos de Esgoto (100g)`, qty: Math.ceil(pontos * 0.1), unit: "un", category: "Hidráulica" }
        );
        break;
      }

      case "loucas": {
        const banheiros = numVal1;
        const cozinhas = numVal2;
        list.push(
          { id: "lc1", name: `Bacia Sanitária com Caixa Acoplada Branca`, qty: banheiros, unit: "un", category: "Hidráulica" },
          { id: "lc2", name: `Cuba para Lavatório em Louça Branca`, qty: banheiros, unit: "un", category: "Hidráulica" },
          { id: "lc3", name: `Pia de Cozinha em Aço Inox (1.20m)`, qty: cozinhas, unit: "un", category: "Hidráulica" },
          { id: "lc4", name: `Torneira Metal Cromado Lavatório/Pia`, qty: (banheiros + cozinhas), unit: "un", category: "Hidráulica" },
          { id: "lc5", name: `Engate Flexível Cromado (40cm)`, qty: (banheiros * 2 + cozinhas), unit: "un", category: "Hidráulica" },
          { id: "lc6", name: `Kit Parafuso Fixação de Vaso Sanitário`, qty: banheiros * 2, unit: "un", category: "Hidráulica" },
          { id: "lc7", name: `Anel de Cera de Vedação para Vaso Sanitário`, qty: banheiros, unit: "un", category: "Hidráulica" }
        );
        break;
      }

      case "reboco": {
        const area = numVal1;
        const esp = numVal2;
        const vol = area * (esp / 100) * 1.1; // 10% loss
        list.push(
          { id: "r1", name: `Cimento Portland CP II-32 (Saco 50kg)`, qty: Math.ceil((vol * 300) / 50), unit: "sc", category: "Materiais Básicos" },
          { id: "r2", name: `Areia Média Lavada`, qty: parseFloat(vol.toFixed(2)), unit: "m³", category: "Materiais Básicos" },
          { id: "r3", name: `Aditivo Plastificante Líquido para Argamassa`, qty: Math.ceil(vol * 2), unit: "L", category: "Materiais Básicos" }
        );
        break;
      }

      case "alvenaria": {
        const area = numVal1;
        const tipo = textVal1; // "8 furos", "9 furos", "Bloco Concreto"
        const baldrame = textVal2 === "Sim";
        const linear = numVal2; // Linear do muro se baldrame ativo

        let blocoFator = 25;
        let blocoNome = "Tijolo Baianinho 8 Furos (9x19x19cm)";
        if (tipo === "9 furos") {
          blocoFator = 33;
          blocoNome = "Tijolo Cerâmico 9 Furos (11.5x14x24cm)";
        } else if (tipo === "Bloco Concreto") {
          blocoFator = 12.5;
          blocoNome = "Bloco de Concreto Estrutural (14x19x39cm)";
        }

        list.push(
          { id: "av1", name: blocoNome, qty: Math.ceil(area * blocoFator * 1.05), unit: "un", category: "Alvenaria/Parede" },
          { id: "av2", name: `Cimento Portland CP II-32 (Saco 50kg)`, qty: Math.ceil((area * 4.5) / 50), unit: "sc", category: "Alvenaria/Parede" },
          { id: "av3", name: `Areia Média Lavada`, qty: parseFloat((area * 0.02).toFixed(2)), unit: "m³", category: "Alvenaria/Parede" },
          { id: "av4", name: `Cal Hidratada CH-I (Saco 20kg)`, qty: Math.ceil((area * 3) / 20), unit: "sc", category: "Alvenaria/Parede" }
        );

        if (baldrame) {
          const volB = linear * 0.2 * 0.2;
          list.push(
            { id: "av10", name: `Cimento Baldrame CP II (Saco 50kg)`, qty: Math.ceil((volB * 350) / 50), unit: "sc", category: "Materiais Básicos" },
            { id: "av11", name: `Barra de Ferro 3/8" (10mm) de 12m`, qty: Math.ceil((linear * 4) / 12), unit: "un", category: "Ferro/Aço" },
            { id: "av12", name: `Barra de Ferro 1/4" (6.3mm) para Estribos (12m)`, qty: Math.ceil((linear / 0.15 * 0.8) / 12), unit: "un", category: "Ferro/Aço" },
            { id: "av13", name: `Tábua de Pinus para Caixaria Baldrame (2.5x30cm)`, qty: Math.ceil((linear * 2) / 3), unit: "un", category: "Madeira" }
          );
        }
        break;
      }

      case "sapatas": {
        const qtd = numVal1;
        const larg = numVal2; // cm
        const comp = numVal3; // cm
        const vol = qtd * (larg / 100) * (comp / 100) * 0.3; // 30cm thickness block
        
        list.push(
          { id: "sp1", name: `Cimento Portland CP II-32 (Saco 50kg)`, qty: Math.ceil((vol * 350) / 50), unit: "sc", category: "Materiais Básicos" },
          { id: "sp2", name: `Areia Média Lavada`, qty: parseFloat((vol * 0.6).toFixed(2)), unit: "m³", category: "Materiais Básicos" },
          { id: "sp3", name: `Pedra Brita nº 1 de Construção`, qty: parseFloat((vol * 0.6).toFixed(2)), unit: "m³", category: "Materiais Básicos" },
          { id: "sp4", name: `Barra de Ferro CA-50 3/8" 10mm (12m)`, qty: Math.ceil((qtd * ((larg / 100 * 8) + (comp / 100 * 8) + 1.5)) / 12), unit: "un", category: "Ferro/Aço" },
          { id: "sp5", name: `Arame Recozido nº 18 de Amarração`, qty: parseFloat((qtd * 0.2).toFixed(1)), unit: "kg", category: "Ferro/Aço" },
          { id: "sp6", name: `Prego Especial com Cabeça 18x27`, qty: parseFloat((qtd * 0.15).toFixed(1)), unit: "kg", category: "Ferro/Aço" }
        );
        break;
      }

      case "vigas": {
        const comp = numVal1;
        const larg = numVal2; // cm
        const alt = numVal3;  // cm
        const vol = comp * (larg / 100) * (alt / 100);
        const estribosQty = Math.ceil(comp / 0.15);
        const estriboLen = (larg * 2 + alt * 2 + 10) / 100;

        list.push(
          { id: "vg1", name: `Cimento Portland CP II-32 (Saco 50kg)`, qty: Math.ceil((vol * 350) / 50), unit: "sc", category: "Materiais Básicos" },
          { id: "vg2", name: `Areia Média Lavada`, qty: parseFloat((vol * 0.6).toFixed(2)), unit: "m³", category: "Materiais Básicos" },
          { id: "vg3", name: `Pedra Brita nº 1 de Construção`, qty: parseFloat((vol * 0.6).toFixed(2)), unit: "m³", category: "Materiais Básicos" },
          { id: "vg4", name: `Barra de Ferro CA-50 3/8" 10mm (12m)`, qty: Math.ceil((comp * 4 * 1.05) / 12), unit: "un", category: "Ferro/Aço" },
          { id: "vg5", name: `Barra de Ferro CA-60 3/16" 5mm para Estribo (12m)`, qty: Math.ceil((estribosQty * estriboLen) / 12), unit: "un", category: "Ferro/Aço" },
          { id: "vg6", name: `Arame Recozido nº 18 de Amarração`, qty: parseFloat((comp * 0.08).toFixed(1)), unit: "kg", category: "Ferro/Aço" },
          { id: "vg7", name: `Tábua de Pinus para Caixaria Viga (3m)`, qty: Math.ceil((comp * (alt / 100) * 2 * 1.05) / 0.9), unit: "un", category: "Madeira" }
        );
        break;
      }

      case "pilares": {
        const qtd = numVal1;
        const alt = numVal2; // m
        const larg = numVal3; // cm
        const prof = 15; // default prof cm
        const vol = qtd * alt * (larg / 100) * (prof / 100);
        const estribosQty = Math.ceil((qtd * alt) / 0.15);
        const estriboLen = (larg * 2 + prof * 2 + 10) / 100;

        list.push(
          { id: "pl1", name: `Cimento Portland CP II-32 (Saco 50kg)`, qty: Math.ceil((vol * 350) / 50), unit: "sc", category: "Materiais Básicos" },
          { id: "pl2", name: `Areia Média Lavada`, qty: parseFloat((vol * 0.6).toFixed(2)), unit: "m³", category: "Materiais Básicos" },
          { id: "pl3", name: `Pedra Brita nº 1 de Construção`, qty: parseFloat((vol * 0.6).toFixed(2)), unit: "m³", category: "Materiais Básicos" },
          { id: "pl4", name: `Barra de Ferro CA-50 3/8" 10mm (12m)`, qty: Math.ceil((qtd * alt * 4 * 1.05) / 12), unit: "un", category: "Ferro/Aço" },
          { id: "pl5", name: `Barra de Ferro CA-60 3/16" 5mm para Estribo (12m)`, qty: Math.ceil((estribosQty * estriboLen) / 12), unit: "un", category: "Ferro/Aço" },
          { id: "pl6", name: `Tábua de Pinus para Formas Pilares (3m)`, qty: Math.ceil((qtd * alt * (larg/100 * 2 + prof/100 * 2)) / 0.9), unit: "un", category: "Madeira" }
        );
        break;
      }

      case "contrapiso": {
        const area = numVal1;
        const esp = numVal2; // cm
        const vol = area * (esp / 100) * 1.08;
        
        list.push(
          { id: "ct1", name: `Cimento Portland CP II-32 (Saco 50kg)`, qty: Math.ceil((vol * 320) / 50), unit: "sc", category: "Materiais Básicos" },
          { id: "ct2", name: `Areia Média Lavada`, qty: parseFloat((vol * 0.6).toFixed(2)), unit: "m³", category: "Materiais Básicos" },
          { id: "ct3", name: `Pedra Brita nº 1 de Construção`, qty: parseFloat((vol * 0.6).toFixed(2)), unit: "m³", category: "Materiais Básicos" }
        );
        break;
      }

      case "porcelanato": {
        const area = numVal1;
        
        list.push(
          { id: "pc1", name: `Porcelanato/Cerâmica de Acabamento (m²)`, qty: Math.ceil(area * 1.10), unit: "m²", category: "Revestimento" },
          { id: "pc2", name: `Argamassa Colante AC-III (Saco 20kg)`, qty: Math.ceil((area * 6) / 20), unit: "sc", category: "Revestimento" },
          { id: "pc3", name: `Rejunte Acrílico Extra-fino para Porcelanato`, qty: Math.ceil(area * 0.35), unit: "kg", category: "Revestimento" },
          { id: "pc4", name: `Cunha de Nivelamento (Reutilizável)`, qty: Math.ceil(area * 12), unit: "un", category: "Revestimento" },
          { id: "pc5", name: `Espaçador / Nivelador Descartável (100un)`, qty: Math.ceil((area * 18) / 100), unit: "cx", category: "Revestimento" }
        );
        break;
      }

      case "eletrica": {
        const area = numVal1;
        const pontos = numVal2;
        
        list.push(
          { id: "el1", name: `Eletroduto Corrugado Amarelo 3/4" (rolo 50m)`, qty: Math.ceil((area * 2.2) / 50), unit: "rl", category: "Elétrica" },
          { id: "el2", name: `Eletroduto Corrugado Amarelo 1/2" (rolo 50m)`, qty: Math.ceil((area * 1.1) / 50), unit: "rl", category: "Elétrica" },
          { id: "el3", name: `Cabo Flexível de Cobre 2.5mm² (Rolo 100m)`, qty: Math.ceil((pontos * 15) / 100), unit: "rl", category: "Elétrica" },
          { id: "el4", name: `Cabo Flexível de Cobre 4.0mm² (Rolo 100m)`, qty: Math.ceil((area * 0.5) / 100), unit: "rl", category: "Elétrica" },
          { id: "el5", name: `Disjuntor Termomagnético DIN Monopolar`, qty: Math.ceil(pontos / 8) + 2, unit: "un", category: "Elétrica" },
          { id: "el6", name: `Caixa de Luz 4x2" Amarela PVC`, qty: pontos, unit: "un", category: "Elétrica" },
          { id: "el7", name: `Fita Isolante de PVC Preta (rolo 20m)`, qty: Math.ceil(pontos / 12), unit: "un", category: "Elétrica" }
        );
        break;
      }
    }

    return list;
  };

  const results = calculateMaterials();

  // Add calculated items directly to active project's material inventory
  const handleAddAllToProject = () => {
    const calculated = results.map(item => {
      // Find matches in existing materials or create a new unique material entry
      const existing = materials.find(m => m.name.toLowerCase() === item.name.toLowerCase());
      
      if (existing) {
        return {
          ...existing,
          qty: existing.qty + item.qty
        };
      } else {
        return {
          id: crypto.randomUUID(),
          category: item.category,
          name: item.name,
          unit: item.unit,
          qty: item.qty,
          price: 0 // Will allow pricing in materials tab
        };
      }
    });

    // Merge together with existing ones
    setMaterials(prev => {
      const updated = [...prev];
      calculated.forEach(calcItem => {
        const idx = updated.findIndex(u => u.name.toLowerCase() === calcItem.name.toLowerCase());
        if (idx !== -1) {
          updated[idx] = calcItem;
        } else {
          updated.push(calcItem);
        }
      });
      return updated;
    });

    setSuccessMsg(`Sucesso! ${calculated.length} materiais calculados foram adicionados à lista da obra.`);
    setTimeout(() => setSuccessMsg(""), 4000);
  };

  // Icon for category
  const getCatIcon = (catId: string) => {
    const match = categories.find(c => c.id === catId);
    return match ? React.createElement(match.icon, { size: 16 }) : <Calculator size={16} />;
  };

  return (
    <div className="tab-content">
      <div className="section-title-row">
        <div>
          <h2 className="section-title">Levantamento de Materiais</h2>
          <span className="muted">Selecione o serviço, informe as medidas e calcule automaticamente os quantitativos necessários.</span>
        </div>
        <button 
          className="btn-primary" 
          onClick={handleAddAllToProject}
          style={{ display: "flex", alignItems: "center", gap: 6 }}
        >
          <Plus size={16} /> Adicionar Materiais à Obra
        </button>
      </div>

      {successMsg && (
        <div style={{ background: "rgba(16, 185, 129, 0.15)", border: "1px solid rgba(16, 185, 129, 0.3)", color: "#34D399", padding: "12px 16px", borderRadius: "12px", fontSize: "14px", display: "flex", alignItems: "center", gap: 8 }}>
          <CheckCircle size={18} />
          {successMsg}
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "280px 1fr", gap: 20 }}>
        {/* Category Sidebar Selector */}
        <div style={{ display: "flex", flexDirection: "column", gap: 6, background: "rgba(10, 10, 12, 0.3)", padding: 12, borderRadius: "20px", border: "1px solid var(--line)" }}>
          <span className="muted small font-bold" style={{ padding: "4px 8px" }}>SERVIÇOS DE LEVANTAMENTO</span>
          <div style={{ overflowY: "auto", maxHeight: "550px", display: "flex", flexDirection: "column", gap: 4, paddingRight: 4 }}>
            {categories.map((cat) => {
              const Icon = cat.icon;
              const active = selectedCat === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => {
                    setSelectedCat(cat.id);
                    // Reset inputs to safe defaults based on category
                    setNumVal1(cat.id === "sapatas" || cat.id === "loucas" || cat.id === "hidraulica" || cat.id === "sanitario" || cat.id === "pilares" ? 4 : 20);
                    setNumVal2(3);
                    setNumVal3(0);
                  }}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    width: "100%",
                    textAlign: "left",
                    padding: "10px 14px",
                    borderRadius: "12px",
                    cursor: "pointer",
                    background: active ? "var(--navy)" : "transparent",
                    color: active ? "#FFF" : "#94A3B8",
                    border: active ? "1px solid var(--navy)" : "1px solid transparent",
                    fontSize: "13px",
                    fontWeight: active ? 600 : 500,
                    transition: "all 0.15s"
                  }}
                  className="hover:bg-white/5"
                >
                  <Icon size={15} />
                  <span>{cat.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Dynamic Parameter Formulation & Calculator View */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Inputs Section */}
          <div className="panel" style={{ borderRadius: "1.5rem" }}>
            <h4 style={{ fontSize: "14px", fontWeight: 700, margin: "0 0 16px 0", textTransform: "uppercase", letterSpacing: "0.05em", color: "#FFF", display: "flex", alignItems: "center", gap: 8 }}>
              {getCatIcon(selectedCat)}
              Configurações de Medição: {categories.find(c => c.id === selectedCat)?.name}
            </h4>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16 }}>
              {/* Conditional input rendering based on selected service */}
              {selectedCat === "forro" && (
                <>
                  <div className="form-field">
                    <label style={{ fontSize: "12px", fontWeight: 600 }} className="text-slate-300">Tipo de Forro</label>
                    <select value={textVal1} onChange={(e) => setTextVal1(e.target.value)} className="cell-input" style={{ background: "rgba(0,0,0,0.2)", border: "1px solid var(--line)" }}>
                      <option value="Drywall">Forro Drywall (Placas de Gesso)</option>
                      <option value="PVC">Forro PVC (Lâminas)</option>
                    </select>
                  </div>
                  {textVal1 === "Drywall" && (
                    <div className="form-field">
                      <label style={{ fontSize: "12px", fontWeight: 600 }} className="text-slate-300">Estrutura</label>
                      <select value={textVal2} onChange={(e) => setTextVal2(e.target.value)} className="cell-input" style={{ background: "rgba(0,0,0,0.2)", border: "1px solid var(--line)" }}>
                        <option value="Aramado">Aramada / Plaqueta</option>
                        <option value="Estruturada">F530 Estruturada</option>
                      </select>
                    </div>
                  )}
                  <div className="form-field">
                    <label style={{ fontSize: "12px", fontWeight: 600 }} className="text-slate-300">Área do Cômodo (m²)</label>
                    <input type="number" value={numVal1} onChange={(e) => setNumVal1(Math.max(0, parseFloat(e.target.value) || 0))} className="cell-input num" style={{ background: "rgba(0,0,0,0.2)", border: "1px solid var(--line)" }} />
                  </div>
                  <div className="form-field">
                    <label style={{ fontSize: "12px", fontWeight: 600 }} className="text-slate-300">Perímetro / Linear (m)</label>
                    <input type="number" value={numVal2} onChange={(e) => setNumVal2(Math.max(0, parseFloat(e.target.value) || 0))} className="cell-input num" style={{ background: "rgba(0,0,0,0.2)", border: "1px solid var(--line)" }} />
                  </div>
                  <div className="form-field">
                    <label style={{ fontSize: "12px", fontWeight: 600 }} className="text-slate-300">Cortineiro (m²)</label>
                    <input type="number" value={numVal3} onChange={(e) => setNumVal3(Math.max(0, parseFloat(e.target.value) || 0))} className="cell-input num" style={{ background: "rgba(0,0,0,0.2)", border: "1px solid var(--line)" }} />
                  </div>
                </>
              )}

              {selectedCat === "parede" && (
                <>
                  <div className="form-field">
                    <label style={{ fontSize: "12px", fontWeight: 600 }} className="text-slate-300">Área da Parede (m²)</label>
                    <input type="number" value={numVal1} onChange={(e) => setNumVal1(Math.max(0, parseFloat(e.target.value) || 0))} className="cell-input num" style={{ background: "rgba(0,0,0,0.2)", border: "1px solid var(--line)" }} />
                  </div>
                  <div className="form-field">
                    <label style={{ fontSize: "12px", fontWeight: 600 }} className="text-slate-300">Placas no Forro / Revestimento</label>
                    <select value={textVal1} onChange={(e) => setTextVal1(e.target.value)} className="cell-input" style={{ background: "rgba(0,0,0,0.2)", border: "1px solid var(--line)" }}>
                      <option value="Simples">Simples (1 placa por face)</option>
                      <option value="Dupla">Dupla (2 placas por face)</option>
                    </select>
                  </div>
                  <div className="form-field">
                    <label style={{ fontSize: "12px", fontWeight: 600 }} className="text-slate-300">Altura do Pé-direito (m)</label>
                    <input type="number" value={numVal2} onChange={(e) => setNumVal2(Math.max(0, parseFloat(e.target.value) || 0))} className="cell-input num" style={{ background: "rgba(0,0,0,0.2)", border: "1px solid var(--line)" }} />
                  </div>
                </>
              )}

              {selectedCat === "cobertura" && (
                <>
                  <div className="form-field">
                    <label style={{ fontSize: "12px", fontWeight: 600 }} className="text-slate-300">Tipo de Telha</label>
                    <select value={textVal1} onChange={(e) => setTextVal1(e.target.value)} className="cell-input" style={{ background: "rgba(0,0,0,0.2)", border: "1px solid var(--line)" }}>
                      <option value="Cerâmica">Cerâmica (15 a 17 un/m²)</option>
                      <option value="Fibrocimento">Fibrocimento (2.44x1.10m)</option>
                      <option value="Zinco">Metálica Termoacústica (Zinco)</option>
                    </select>
                  </div>
                  <div className="form-field">
                    <label style={{ fontSize: "12px", fontWeight: 600 }} className="text-slate-300">Área Projetada Horizontal (m²)</label>
                    <input type="number" value={numVal1} onChange={(e) => setNumVal1(Math.max(0, parseFloat(e.target.value) || 0))} className="cell-input num" style={{ background: "rgba(0,0,0,0.2)", border: "1px solid var(--line)" }} />
                  </div>
                  <div className="form-field">
                    <label style={{ fontSize: "12px", fontWeight: 600 }} className="text-slate-300">Inclinação do Telhado (%)</label>
                    <input type="number" value={numVal2} onChange={(e) => setNumVal2(Math.max(0, parseFloat(e.target.value) || 0))} className="cell-input num" style={{ background: "rgba(0,0,0,0.2)", border: "1px solid var(--line)" }} />
                  </div>
                </>
              )}

              {selectedCat === "laje" && (
                <>
                  <div className="form-field">
                    <label style={{ fontSize: "12px", fontWeight: 600 }} className="text-slate-300">Área da Laje (m²)</label>
                    <input type="number" value={numVal1} onChange={(e) => setNumVal1(Math.max(0, parseFloat(e.target.value) || 0))} className="cell-input num" style={{ background: "rgba(0,0,0,0.2)", border: "1px solid var(--line)" }} />
                  </div>
                  <div className="form-field">
                    <label style={{ fontSize: "12px", fontWeight: 600 }} className="text-slate-300">Tipo de Lajota / Enchimento</label>
                    <select value={textVal1} onChange={(e) => setTextVal1(e.target.value)} className="cell-input" style={{ background: "rgba(0,0,0,0.2)", border: "1px solid var(--line)" }}>
                      <option value="Cerâmica">Lajota Cerâmica</option>
                      <option value="EPS">Isopor (EPS)</option>
                    </select>
                  </div>
                </>
              )}

              {selectedCat === "piso_granilite" && (
                <>
                  <div className="form-field">
                    <label style={{ fontSize: "12px", fontWeight: 600 }} className="text-slate-300">Área do Piso (m²)</label>
                    <input type="number" value={numVal1} onChange={(e) => setNumVal1(Math.max(0, parseFloat(e.target.value) || 0))} className="cell-input num" style={{ background: "rgba(0,0,0,0.2)", border: "1px solid var(--line)" }} />
                  </div>
                  <div className="form-field">
                    <label style={{ fontSize: "12px", fontWeight: 600 }} className="text-slate-300">Espessura Média (cm)</label>
                    <input type="number" value={numVal2} onChange={(e) => setNumVal2(Math.max(0, parseFloat(e.target.value) || 0))} className="cell-input num" style={{ background: "rgba(0,0,0,0.2)", border: "1px solid var(--line)" }} />
                  </div>
                </>
              )}

              {selectedCat === "pintura" && (
                <>
                  <div className="form-field">
                    <label style={{ fontSize: "12px", fontWeight: 600 }} className="text-slate-300">Área total de Paredes (m²)</label>
                    <input type="number" value={numVal1} onChange={(e) => setNumVal1(Math.max(0, parseFloat(e.target.value) || 0))} className="cell-input num" style={{ background: "rgba(0,0,0,0.2)", border: "1px solid var(--line)" }} />
                  </div>
                  <div className="form-field">
                    <label style={{ fontSize: "12px", fontWeight: 600 }} className="text-slate-300">Tipo de Massa</label>
                    <select value={textVal1} onChange={(e) => setTextVal1(e.target.value)} className="cell-input" style={{ background: "rgba(0,0,0,0.2)", border: "1px solid var(--line)" }}>
                      <option value="Massa Corrida">Massa Corrida PVA (Interno)</option>
                      <option value="Massa Acrílica">Massa Acrílica (Externo/Úmido)</option>
                    </select>
                  </div>
                  <div className="form-field">
                    <label style={{ fontSize: "12px", fontWeight: 600 }} className="text-slate-300">Número de Demãos</label>
                    <input type="number" value={numVal2} onChange={(e) => setNumVal2(Math.max(1, parseInt(e.target.value) || 1))} className="cell-input num" style={{ background: "rgba(0,0,0,0.2)", border: "1px solid var(--line)" }} />
                  </div>
                </>
              )}

              {(selectedCat === "hidraulica" || selectedCat === "sanitario") && (
                <>
                  <div className="form-field">
                    <label style={{ fontSize: "12px", fontWeight: 600 }} className="text-slate-300">Número de Pontos de Água/Esgoto</label>
                    <input type="number" value={numVal1} onChange={(e) => setNumVal1(Math.max(1, parseInt(e.target.value) || 1))} className="cell-input num" style={{ background: "rgba(0,0,0,0.2)", border: "1px solid var(--line)" }} />
                  </div>
                  <div className="form-field">
                    <label style={{ fontSize: "12px", fontWeight: 600 }} className="text-slate-300">Metragem Estimada de Tubulação (m)</label>
                    <input type="number" value={numVal2} onChange={(e) => setNumVal2(Math.max(1, parseFloat(e.target.value) || 1))} className="cell-input num" style={{ background: "rgba(0,0,0,0.2)", border: "1px solid var(--line)" }} />
                  </div>
                </>
              )}

              {selectedCat === "loucas" && (
                <>
                  <div className="form-field">
                    <label style={{ fontSize: "12px", fontWeight: 600 }} className="text-slate-300">Qtd de Banheiros</label>
                    <input type="number" value={numVal1} onChange={(e) => setNumVal1(Math.max(0, parseInt(e.target.value) || 0))} className="cell-input num" style={{ background: "rgba(0,0,0,0.2)", border: "1px solid var(--line)" }} />
                  </div>
                  <div className="form-field">
                    <label style={{ fontSize: "12px", fontWeight: 600 }} className="text-slate-300">Qtd de Cozinhas</label>
                    <input type="number" value={numVal2} onChange={(e) => setNumVal2(Math.max(0, parseInt(e.target.value) || 0))} className="cell-input num" style={{ background: "rgba(0,0,0,0.2)", border: "1px solid var(--line)" }} />
                  </div>
                </>
              )}

              {selectedCat === "reboco" && (
                <>
                  <div className="form-field">
                    <label style={{ fontSize: "12px", fontWeight: 600 }} className="text-slate-300">Área Total do Reboco (m²)</label>
                    <input type="number" value={numVal1} onChange={(e) => setNumVal1(Math.max(0, parseFloat(e.target.value) || 0))} className="cell-input num" style={{ background: "rgba(0,0,0,0.2)", border: "1px solid var(--line)" }} />
                  </div>
                  <div className="form-field">
                    <label style={{ fontSize: "12px", fontWeight: 600 }} className="text-slate-300">Espessura (cm)</label>
                    <input type="number" value={numVal2} onChange={(e) => setNumVal2(Math.max(0.5, parseFloat(e.target.value) || 0.5))} className="cell-input num" style={{ background: "rgba(0,0,0,0.2)", border: "1px solid var(--line)" }} />
                  </div>
                </>
              )}

              {selectedCat === "alvenaria" && (
                <>
                  <div className="form-field">
                    <label style={{ fontSize: "12px", fontWeight: 600 }} className="text-slate-300">Área de Alvenaria (m²)</label>
                    <input type="number" value={numVal1} onChange={(e) => setNumVal1(Math.max(0, parseFloat(e.target.value) || 0))} className="cell-input num" style={{ background: "rgba(0,0,0,0.2)", border: "1px solid var(--line)" }} />
                  </div>
                  <div className="form-field">
                    <label style={{ fontSize: "12px", fontWeight: 600 }} className="text-slate-300">Tipo de Bloco</label>
                    <select value={textVal1} onChange={(e) => setTextVal1(e.target.value)} className="cell-input" style={{ background: "rgba(0,0,0,0.2)", border: "1px solid var(--line)" }}>
                      <option value="8 furos">Cerâmico 8 Furos (9x19x19)</option>
                      <option value="9 furos">Cerâmico 9 Furos (11.5x14x24)</option>
                      <option value="Bloco Concreto">Bloco de Concreto (14x19x39)</option>
                    </select>
                  </div>
                  <div className="form-field">
                    <label style={{ fontSize: "12px", fontWeight: 600 }} className="text-slate-300">Calcular Baldrame e Caixaria?</label>
                    <select value={textVal2} onChange={(e) => setTextVal2(e.target.value)} className="cell-input" style={{ background: "rgba(0,0,0,0.2)", border: "1px solid var(--line)" }}>
                      <option value="Não">Não (Somente alvenaria de vedação)</option>
                      <option value="Sim">Sim (Incluir ferro, concreto, madeira)</option>
                    </select>
                  </div>
                  {textVal2 === "Sim" && (
                    <div className="form-field">
                      <label style={{ fontSize: "12px", fontWeight: 600 }} className="text-slate-300">Comprimento do Baldrame (m)</label>
                      <input type="number" value={numVal2} onChange={(e) => setNumVal2(Math.max(0, parseFloat(e.target.value) || 0))} className="cell-input num" style={{ background: "rgba(0,0,0,0.2)", border: "1px solid var(--line)" }} />
                    </div>
                  )}
                </>
              )}

              {selectedCat === "sapatas" && (
                <>
                  <div className="form-field">
                    <label style={{ fontSize: "12px", fontWeight: 600 }} className="text-slate-300">Quantidade de Sapatas (un)</label>
                    <input type="number" value={numVal1} onChange={(e) => setNumVal1(Math.max(1, parseInt(e.target.value) || 1))} className="cell-input num" style={{ background: "rgba(0,0,0,0.2)", border: "1px solid var(--line)" }} />
                  </div>
                  <div className="form-field">
                    <label style={{ fontSize: "12px", fontWeight: 600 }} className="text-slate-300">Largura da Sapata (cm)</label>
                    <input type="number" value={numVal2} onChange={(e) => setNumVal2(Math.max(1, parseFloat(e.target.value) || 1))} className="cell-input num" style={{ background: "rgba(0,0,0,0.2)", border: "1px solid var(--line)" }} />
                  </div>
                  <div className="form-field">
                    <label style={{ fontSize: "12px", fontWeight: 600 }} className="text-slate-300">Comprimento da Sapata (cm)</label>
                    <input type="number" value={numVal3} onChange={(e) => setNumVal3(Math.max(1, parseFloat(e.target.value) || 1))} className="cell-input num" style={{ background: "rgba(0,0,0,0.2)", border: "1px solid var(--line)" }} />
                  </div>
                </>
              )}

              {selectedCat === "vigas" && (
                <>
                  <div className="form-field">
                    <label style={{ fontSize: "12px", fontWeight: 600 }} className="text-slate-300">Comprimento Total (m)</label>
                    <input type="number" value={numVal1} onChange={(e) => setNumVal1(Math.max(0, parseFloat(e.target.value) || 0))} className="cell-input num" style={{ background: "rgba(0,0,0,0.2)", border: "1px solid var(--line)" }} />
                  </div>
                  <div className="form-field">
                    <label style={{ fontSize: "12px", fontWeight: 600 }} className="text-slate-300">Largura da Viga (cm)</label>
                    <input type="number" value={numVal2} onChange={(e) => setNumVal2(Math.max(1, parseFloat(e.target.value) || 1))} className="cell-input num" style={{ background: "rgba(0,0,0,0.2)", border: "1px solid var(--line)" }} />
                  </div>
                  <div className="form-field">
                    <label style={{ fontSize: "12px", fontWeight: 600 }} className="text-slate-300">Altura da Viga (cm)</label>
                    <input type="number" value={numVal3} onChange={(e) => setNumVal3(Math.max(1, parseFloat(e.target.value) || 1))} className="cell-input num" style={{ background: "rgba(0,0,0,0.2)", border: "1px solid var(--line)" }} />
                  </div>
                </>
              )}

              {selectedCat === "pilares" && (
                <>
                  <div className="form-field">
                    <label style={{ fontSize: "12px", fontWeight: 600 }} className="text-slate-300">Quantidade de Pilares (un)</label>
                    <input type="number" value={numVal1} onChange={(e) => setNumVal1(Math.max(1, parseInt(e.target.value) || 1))} className="cell-input num" style={{ background: "rgba(0,0,0,0.2)", border: "1px solid var(--line)" }} />
                  </div>
                  <div className="form-field">
                    <label style={{ fontSize: "12px", fontWeight: 600 }} className="text-slate-300">Altura / Pé-direito (m)</label>
                    <input type="number" value={numVal2} onChange={(e) => setNumVal2(Math.max(0, parseFloat(e.target.value) || 0))} className="cell-input num" style={{ background: "rgba(0,0,0,0.2)", border: "1px solid var(--line)" }} />
                  </div>
                  <div className="form-field">
                    <label style={{ fontSize: "12px", fontWeight: 600 }} className="text-slate-300">Seção Lado A (cm)</label>
                    <input type="number" value={numVal3} onChange={(e) => setNumVal3(Math.max(1, parseFloat(e.target.value) || 1))} className="cell-input num" style={{ background: "rgba(0,0,0,0.2)", border: "1px solid var(--line)" }} />
                  </div>
                </>
              )}

              {selectedCat === "contrapiso" && (
                <>
                  <div className="form-field">
                    <label style={{ fontSize: "12px", fontWeight: 600 }} className="text-slate-300">Área do Contrapiso (m²)</label>
                    <input type="number" value={numVal1} onChange={(e) => setNumVal1(Math.max(0, parseFloat(e.target.value) || 0))} className="cell-input num" style={{ background: "rgba(0,0,0,0.2)", border: "1px solid var(--line)" }} />
                  </div>
                  <div className="form-field">
                    <label style={{ fontSize: "12px", fontWeight: 600 }} className="text-slate-300">Espessura (cm)</label>
                    <input type="number" value={numVal2} onChange={(e) => setNumVal2(Math.max(1, parseFloat(e.target.value) || 1))} className="cell-input num" style={{ background: "rgba(0,0,0,0.2)", border: "1px solid var(--line)" }} />
                  </div>
                </>
              )}

              {selectedCat === "porcelanato" && (
                <>
                  <div className="form-field">
                    <label style={{ fontSize: "12px", fontWeight: 600 }} className="text-slate-300">Área de Revestimento (m²)</label>
                    <input type="number" value={numVal1} onChange={(e) => setNumVal1(Math.max(0, parseFloat(e.target.value) || 0))} className="cell-input num" style={{ background: "rgba(0,0,0,0.2)", border: "1px solid var(--line)" }} />
                  </div>
                </>
              )}

              {selectedCat === "eletrica" && (
                <>
                  <div className="form-field">
                    <label style={{ fontSize: "12px", fontWeight: 600 }} className="text-slate-300">Área do Imóvel (m²)</label>
                    <input type="number" value={numVal1} onChange={(e) => setNumVal1(Math.max(0, parseFloat(e.target.value) || 0))} className="cell-input num" style={{ background: "rgba(0,0,0,0.2)", border: "1px solid var(--line)" }} />
                  </div>
                  <div className="form-field">
                    <label style={{ fontSize: "12px", fontWeight: 600 }} className="text-slate-300">Número Total de Pontos (Tomadas/Interruptores)</label>
                    <input type="number" value={numVal2} onChange={(e) => setNumVal2(Math.max(1, parseInt(e.target.value) || 1))} className="cell-input num" style={{ background: "rgba(0,0,0,0.2)", border: "1px solid var(--line)" }} />
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Results Checklist Table */}
          <div className="panel" style={{ borderRadius: "1.5rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <h4 style={{ fontSize: "14px", fontWeight: 700, margin: 0, textTransform: "uppercase", letterSpacing: "0.05em", color: "#FFF" }}>
                Quantitativo Calculado Estimado
              </h4>
              <span className="badge" style={{ "--badge-color": "#10B981" } as React.CSSProperties}>Estimativa do Sistema</span>
            </div>

            <div className="table-wrap">
              <table className="grid-table">
                <thead>
                  <tr>
                    <th>Material Calculado</th>
                    <th className="num">Quantidade</th>
                    <th>Unidade</th>
                    <th>Categoria Associada</th>
                  </tr>
                </thead>
                <tbody>
                  {results.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="muted" style={{ textAlign: "center", padding: "20px 0" }}>
                        Informe os dados para gerar os quantitativos de materiais.
                      </td>
                    </tr>
                  ) : (
                    results.map((item, idx) => (
                      <tr key={idx}>
                        <td style={{ fontWeight: 600, color: "#FFF" }}>{item.name}</td>
                        <td className="num" style={{ fontFamily: "var(--font-mono)", fontWeight: 700, color: "var(--amber)", fontSize: "15px" }}>{item.qty}</td>
                        <td style={{ fontFamily: "var(--font-mono)", fontSize: "13px" }}>{item.unit}</td>
                        <td>
                          <span 
                            style={{ 
                              background: "rgba(255,255,255,0.05)", 
                              padding: "2px 8px", 
                              borderRadius: "10px", 
                              fontSize: "11px", 
                              fontWeight: 500 
                            }}
                          >
                            {item.category}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div style={{ display: "flex", alignItems: "flex-start", gap: 10, marginTop: 16, background: "rgba(255,255,255,0.02)", padding: 12, borderRadius: "12px", border: "1px dashed var(--line)" }}>
              <InfoIcon size={16} className="text-indigo-400" style={{ flexShrink: 0, marginTop: 2 }} />
              <p className="muted small" style={{ margin: 0, lineHeight: 1.4 }}>
                A estimativa baseia-se nos índices de consumo e perdas de referência da tabela SINAPI/TCPO nacional. Recomenda-se acrescentar uma margem de segurança de 5% a 10% dependendo das peculiaridades e do nível de desperdício previsto em seu canteiro de obras.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
