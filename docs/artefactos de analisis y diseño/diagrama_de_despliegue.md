# Diagrama de Despliegue — Topología Física y de Ejecución (Grupo 6)

## 1. Propósito
Representar la distribución física y de red de los nodos de hardware, entornos de simulación, aplicaciones cliente/servidor y servicios en la nube que integran el sistema.

## 2. Diagrama de despliegue (Mermaid)

```drawio
<mxfile>
  <diagram id="iaBZx8YKjFkpFYQYeFZI" name="Página-1">
    <mxGraphModel dx="2" dy="1" grid="0" gridSize="10" guides="1" tooltips="0" connect="0" arrows="0" fold="0" page="0" pageScale="1" pageWidth="827" pageHeight="1169" math="0" shadow="0">
      <root>
        <mxCell id="1cAB8REOMlht1F2oqI75-0" />
        <mxCell id="1cAB8REOMlht1F2oqI75-1" parent="1cAB8REOMlht1F2oqI75-0" />
        <UserObject label="" mermaidData="{&#xa;  &quot;data&quot;: &quot;flowchart TB\n    subgraph NodoCollar[\&quot;Nodo Collar — Arduino Nano v3 (o Simulador Wokwi)\&quot;]\n        FWCollar[\&quot;Firmware Collar (C/C++)&lt;br/&gt;GPS + Lógica de Collar + Radio\&quot;]\n        GPSMod[\&quot;Módulo GPS u-blox NEO-6M&lt;br/&gt;(o Ruta GPX Simulada)\&quot;]\n        LoRaCollar[\&quot;Módulo LoRa SX1278 Ra-01&lt;br/&gt;433 MHz (o Puerto Serie RadioSim)\&quot;]\n        ActCollar[\&quot;Buzzer y LED Locales\&quot;]\n\n        FWCollar --- GPSMod\n        FWCollar --- LoRaCollar\n        FWCollar --- ActCollar\n    end\n\n    subgraph NodoUnidad[\&quot;Nodo Unidad de Usuario — ESP32 Wemos D1 R32 (o Wokwi / Simulador)\&quot;]\n        LoRaUnit[\&quot;Módulo LoRa SX1278 Ra-01&lt;br/&gt;433 MHz (o Puerto Serie RadioSim)\&quot;]\n        FWUnit[\&quot;Firmware Unidad (C/C++)&lt;br/&gt;Validador de Tramas + Puente BLE\&quot;]\n        BLEMod[\&quot;Controlador Bluetooth LE\&quot;]\n        ActUnit[\&quot;Buzzer, LED y OLED (opcional)\&quot;]\n\n        LoRaUnit --- FWUnit\n        FWUnit --- BLEMod\n        FWUnit --- ActUnit\n    end\n\n    subgraph NodoMovil[\&quot;Dispositivo Móvil — Android\&quot;]\n        OvenbirdApp[\&quot;App Ovenbird Smart&lt;br/&gt;(Modo Real o Simulado)\&quot;]\n    end\n\n    subgraph NodoCliente[\&quot;Navegador / Cliente Web\&quot;]\n        Browser[\&quot;Cliente Web (Escritorio / Móvil)&lt;br/&gt;Frontend Next.js + @ovenbird/react\&quot;]\n    end\n\n    subgraph NodoServidor[\&quot;Servidor de Aplicación y Datos\&quot;]\n        NestServer[\&quot;Proceso Backend NestJS&lt;br/&gt;API REST + Swagger + @ovenbird/node\&quot;]\n        DBNode[\&quot;Base de Datos Persistente&lt;br/&gt;(Usuarios, Mascotas, Vínculos, Roles)\&quot;]\n\n        NestServer --- DBNode\n    end\n\n    subgraph NubeCatedra[\&quot;Ovenbird IoT Cloud (Cátedra — Tenant Grupo 6)\&quot;]\n        CloudServices[\&quot;API REST, Eventos en Tiempo Real,&lt;br/&gt;Pairing Codes y Embed Tokens\&quot;]\n    end\n\n    LoRaCollar &lt;== \&quot;Enlace Inalámbrico LoRa 433 MHz&lt;br/&gt;(o Tramas Serie en Simulación)\&quot; ==&gt; LoRaUnit\n    BLEMod &lt;== \&quot;Bluetooth Low Energy (BLE)\&quot; ==&gt; OvenbirdApp\n    OvenbirdApp &lt;== \&quot;HTTPS (TLS)\&quot; ==&gt; CloudServices\n    Browser &lt;== \&quot;HTTPS / HTTP (API REST + Embed Token)\&quot; ==&gt; NestServer\n    Browser &lt;== \&quot;HTTPS / SDK (@ovenbird/react)\&quot; ==&gt; CloudServices\n    NestServer &lt;== \&quot;HTTPS (@ovenbird/node + clientId/clientSecret)\&quot; ==&gt; CloudServices&quot;,&#xa;  &quot;config&quot;: null&#xa;}" id="EfMPLEM3VQVWRgiW1gu7-0">
          <mxCell connectable="0" parent="1cAB8REOMlht1F2oqI75-1" style="group;transparentBounds=1;editIcon=1;lockedGroup=0;groupPadding=10;" vertex="1">
            <mxGeometry as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="Nodo Collar — Arduino Nano v3 (o Simulador Wokwi)" mermaidId="n:NodoCollar" mermaidBaseStyle="html=1;whiteSpace=wrap;strokeWidth=1;verticalAlign=top;fillColor=light-dark(#ffffde,#1f2020);strokeColor=light-dark(#aaaa33,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="Nodo Collar — Arduino Nano v3 (o Simulador Wokwi)" id="1cAB8REOMlht1F2oqI75-2">
          <mxCell parent="EfMPLEM3VQVWRgiW1gu7-0" style="html=1;whiteSpace=wrap;strokeWidth=1;verticalAlign=top;fillColor=light-dark(#ffffde,#1f2020);strokeColor=light-dark(#aaaa33,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="266" width="941" x="10" y="10" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="Firmware Collar (C/C++)&#xa;GPS + Lógica de Collar + Radio" mermaidId="n:FWCollar" mermaidBaseStyle="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="Firmware Collar (C/C++)&#xa;GPS + Lógica de Collar + Radio" id="1cAB8REOMlht1F2oqI75-3">
          <mxCell parent="1cAB8REOMlht1F2oqI75-2" style="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="73" width="278" x="294" y="45" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="Módulo GPS u-blox NEO-6M&#xa;(o Ruta GPX Simulada)" mermaidId="n:GPSMod" mermaidBaseStyle="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="Módulo GPS u-blox NEO-6M&#xa;(o Ruta GPX Simulada)" id="1cAB8REOMlht1F2oqI75-4">
          <mxCell parent="1cAB8REOMlht1F2oqI75-2" style="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="73" width="253" x="653" y="168" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="Módulo LoRa SX1278 Ra-01&#xa;433 MHz (o Puerto Serie RadioSim)" mermaidId="n:LoRaCollar" mermaidBaseStyle="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="Módulo LoRa SX1278 Ra-01&#xa;433 MHz (o Puerto Serie RadioSim)" id="1cAB8REOMlht1F2oqI75-5">
          <mxCell parent="1cAB8REOMlht1F2oqI75-2" style="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="73" width="308" x="295" y="168" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="Buzzer y LED Locales" mermaidId="n:ActCollar" mermaidBaseStyle="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="Buzzer y LED Locales" id="1cAB8REOMlht1F2oqI75-6">
          <mxCell parent="1cAB8REOMlht1F2oqI75-2" style="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="54" width="210" x="35" y="178" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:FWCollar-&gt;GPSMod#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=none;strokeColor=light-dark(#333333,#cccccc);exitX=1;exitY=0.84;entryX=0.5;entryY=0;" mermaidBaseValue="" id="1cAB8REOMlht1F2oqI75-27">
          <mxCell edge="1" parent="1cAB8REOMlht1F2oqI75-2" source="1cAB8REOMlht1F2oqI75-3" style="curved=1;startArrow=none;endArrow=none;strokeColor=light-dark(#333333,#cccccc);exitX=1;exitY=0.84;entryX=0.5;entryY=0;" target="1cAB8REOMlht1F2oqI75-4">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="779" y="143" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:FWCollar-&gt;LoRaCollar#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=none;strokeColor=light-dark(#333333,#cccccc);exitX=0.53;exitY=1;entryX=0.5;entryY=0;" mermaidBaseValue="" id="1cAB8REOMlht1F2oqI75-28">
          <mxCell edge="1" parent="1cAB8REOMlht1F2oqI75-2" source="1cAB8REOMlht1F2oqI75-3" style="curved=1;startArrow=none;endArrow=none;strokeColor=light-dark(#333333,#cccccc);exitX=0.53;exitY=1;entryX=0.5;entryY=0;" target="1cAB8REOMlht1F2oqI75-5">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="449" y="143" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:FWCollar-&gt;ActCollar#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=none;strokeColor=light-dark(#333333,#cccccc);exitX=0;exitY=0.9;entryX=0.5;entryY=0;" mermaidBaseValue="" id="1cAB8REOMlht1F2oqI75-29">
          <mxCell edge="1" parent="1cAB8REOMlht1F2oqI75-2" source="1cAB8REOMlht1F2oqI75-3" style="curved=1;startArrow=none;endArrow=none;strokeColor=light-dark(#333333,#cccccc);exitX=0;exitY=0.9;entryX=0.5;entryY=0;" target="1cAB8REOMlht1F2oqI75-6">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="140" y="143" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="Nodo Unidad de Usuario — ESP32 Wemos D1 R32 (o Wokwi / Simulador)" mermaidId="n:NodoUnidad" mermaidBaseStyle="html=1;whiteSpace=wrap;strokeWidth=1;verticalAlign=top;fillColor=light-dark(#ffffde,#1f2020);strokeColor=light-dark(#aaaa33,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="Nodo Unidad de Usuario — ESP32 Wemos D1 R32 (o Wokwi / Simulador)" id="1cAB8REOMlht1F2oqI75-7">
          <mxCell parent="EfMPLEM3VQVWRgiW1gu7-0" style="html=1;whiteSpace=wrap;strokeWidth=1;verticalAlign=top;fillColor=light-dark(#ffffde,#1f2020);strokeColor=light-dark(#aaaa33,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="405" width="636" x="117" y="344" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="Módulo LoRa SX1278 Ra-01&#xa;433 MHz (o Puerto Serie RadioSim)" mermaidId="n:LoRaUnit" mermaidBaseStyle="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="Módulo LoRa SX1278 Ra-01&#xa;433 MHz (o Puerto Serie RadioSim)" id="1cAB8REOMlht1F2oqI75-8">
          <mxCell parent="1cAB8REOMlht1F2oqI75-7" style="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="73" width="308" x="188" y="45" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="Firmware Unidad (C/C++)&#xa;Validador de Tramas + Puente BLE" mermaidId="n:FWUnit" mermaidBaseStyle="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="Firmware Unidad (C/C++)&#xa;Validador de Tramas + Puente BLE" id="1cAB8REOMlht1F2oqI75-9">
          <mxCell parent="1cAB8REOMlht1F2oqI75-7" style="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="73" width="303" x="190" y="168" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="Controlador Bluetooth LE" mermaidId="n:BLEMod" mermaidBaseStyle="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="Controlador Bluetooth LE" id="1cAB8REOMlht1F2oqI75-10">
          <mxCell parent="1cAB8REOMlht1F2oqI75-7" style="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="54" width="241" x="360" y="326" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="Buzzer, LED y OLED (opcional)" mermaidId="n:ActUnit" mermaidBaseStyle="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="Buzzer, LED y OLED (opcional)" id="1cAB8REOMlht1F2oqI75-11">
          <mxCell parent="1cAB8REOMlht1F2oqI75-7" style="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="54" width="275" x="35" y="326" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:LoRaUnit-&gt;FWUnit#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=none;strokeColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=0.5;entryY=0;" mermaidBaseValue="" id="1cAB8REOMlht1F2oqI75-30">
          <mxCell edge="1" parent="1cAB8REOMlht1F2oqI75-7" source="1cAB8REOMlht1F2oqI75-8" style="curved=1;startArrow=none;endArrow=none;strokeColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=0.5;entryY=0;" target="1cAB8REOMlht1F2oqI75-9">
            <mxGeometry relative="1" as="geometry">
              <Array as="points" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:FWUnit-&gt;BLEMod#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=none;strokeColor=light-dark(#333333,#cccccc);exitX=0.77;exitY=1;entryX=0.5;entryY=0;" mermaidBaseValue="" id="1cAB8REOMlht1F2oqI75-31">
          <mxCell edge="1" parent="1cAB8REOMlht1F2oqI75-7" source="1cAB8REOMlht1F2oqI75-9" style="curved=1;startArrow=none;endArrow=none;strokeColor=light-dark(#333333,#cccccc);exitX=0.77;exitY=1;entryX=0.5;entryY=0;" target="1cAB8REOMlht1F2oqI75-10">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="480" y="266" />
                <mxPoint x="480" y="291" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:FWUnit-&gt;ActUnit#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=none;strokeColor=light-dark(#333333,#cccccc);exitX=0.17;exitY=1;entryX=0.5;entryY=0;" mermaidBaseValue="" id="1cAB8REOMlht1F2oqI75-32">
          <mxCell edge="1" parent="1cAB8REOMlht1F2oqI75-7" source="1cAB8REOMlht1F2oqI75-9" style="curved=1;startArrow=none;endArrow=none;strokeColor=light-dark(#333333,#cccccc);exitX=0.17;exitY=1;entryX=0.5;entryY=0;" target="1cAB8REOMlht1F2oqI75-11">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="172" y="266" />
                <mxPoint x="172" y="291" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="Dispositivo Móvil — Android" mermaidId="n:NodoMovil" mermaidBaseStyle="html=1;whiteSpace=wrap;strokeWidth=1;verticalAlign=top;fillColor=light-dark(#ffffde,#1f2020);strokeColor=light-dark(#aaaa33,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="Dispositivo Móvil — Android" id="1cAB8REOMlht1F2oqI75-12">
          <mxCell parent="EfMPLEM3VQVWRgiW1gu7-0" style="html=1;whiteSpace=wrap;strokeWidth=1;verticalAlign=top;fillColor=light-dark(#ffffde,#1f2020);strokeColor=light-dark(#aaaa33,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="143" width="298" x="448" y="807" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="App Ovenbird Smart&#xa;(Modo Real o Simulado)" mermaidId="n:OvenbirdApp" mermaidBaseStyle="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="App Ovenbird Smart&#xa;(Modo Real o Simulado)" id="1cAB8REOMlht1F2oqI75-13">
          <mxCell parent="1cAB8REOMlht1F2oqI75-12" style="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="73" width="228" x="35" y="45" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="Navegador / Cliente Web" mermaidId="n:NodoCliente" mermaidBaseStyle="html=1;whiteSpace=wrap;strokeWidth=1;verticalAlign=top;fillColor=light-dark(#ffffde,#1f2020);strokeColor=light-dark(#aaaa33,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="Navegador / Cliente Web" id="1cAB8REOMlht1F2oqI75-14">
          <mxCell parent="EfMPLEM3VQVWRgiW1gu7-0" style="html=1;whiteSpace=wrap;strokeWidth=1;verticalAlign=top;fillColor=light-dark(#ffffde,#1f2020);strokeColor=light-dark(#aaaa33,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="143" width="390" x="1044" y="615" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="Cliente Web (Escritorio / Móvil)&#xa;Frontend Next.js + @ovenbird/react" mermaidId="n:Browser" mermaidBaseStyle="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="Cliente Web (Escritorio / Móvil)&#xa;Frontend Next.js + @ovenbird/react" id="1cAB8REOMlht1F2oqI75-15">
          <mxCell parent="1cAB8REOMlht1F2oqI75-14" style="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="73" width="320" x="35" y="45" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="Servidor de Aplicación y Datos" mermaidId="n:NodoServidor" mermaidBaseStyle="html=1;whiteSpace=wrap;strokeWidth=1;verticalAlign=top;fillColor=light-dark(#ffffde,#1f2020);strokeColor=light-dark(#aaaa33,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="Servidor de Aplicación y Datos" id="1cAB8REOMlht1F2oqI75-16">
          <mxCell parent="EfMPLEM3VQVWRgiW1gu7-0" style="html=1;whiteSpace=wrap;strokeWidth=1;verticalAlign=top;fillColor=light-dark(#ffffde,#1f2020);strokeColor=light-dark(#aaaa33,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="335" width="496" x="1188" y="807" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="Proceso Backend NestJS&#xa;API REST + Swagger + @ovenbird/node" mermaidId="n:NestServer" mermaidBaseStyle="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="Proceso Backend NestJS&#xa;API REST + Swagger + @ovenbird/node" id="1cAB8REOMlht1F2oqI75-17">
          <mxCell parent="1cAB8REOMlht1F2oqI75-16" style="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="73" width="335" x="35" y="45" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="Base de Datos Persistente&#xa;(Usuarios, Mascotas, Vínculos, Roles)" mermaidId="n:DBNode" mermaidBaseStyle="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="Base de Datos Persistente&#xa;(Usuarios, Mascotas, Vínculos, Roles)" id="1cAB8REOMlht1F2oqI75-18">
          <mxCell parent="1cAB8REOMlht1F2oqI75-16" style="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="73" width="324" x="137" y="237" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:NestServer-&gt;DBNode#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=none;strokeColor=light-dark(#333333,#cccccc);exitX=0.67;exitY=1;entryX=0.5;entryY=0;" mermaidBaseValue="" id="1cAB8REOMlht1F2oqI75-33">
          <mxCell edge="1" parent="1cAB8REOMlht1F2oqI75-16" source="1cAB8REOMlht1F2oqI75-17" style="curved=1;startArrow=none;endArrow=none;strokeColor=light-dark(#333333,#cccccc);exitX=0.67;exitY=1;entryX=0.5;entryY=0;" target="1cAB8REOMlht1F2oqI75-18">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="299" y="143" />
                <mxPoint x="299" y="178" />
                <mxPoint x="299" y="212" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="Ovenbird IoT Cloud (Cátedra — Tenant Grupo 6)" mermaidId="n:NubeCatedra" mermaidBaseStyle="html=1;whiteSpace=wrap;strokeWidth=1;verticalAlign=top;fillColor=light-dark(#ffffde,#1f2020);strokeColor=light-dark(#aaaa33,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="Ovenbird IoT Cloud (Cátedra — Tenant Grupo 6)" id="1cAB8REOMlht1F2oqI75-19">
          <mxCell parent="EfMPLEM3VQVWRgiW1gu7-0" style="html=1;whiteSpace=wrap;strokeWidth=1;verticalAlign=top;fillColor=light-dark(#ffffde,#1f2020);strokeColor=light-dark(#aaaa33,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="143" width="376" x="554" y="999" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="API REST, Eventos en Tiempo Real,&#xa;Pairing Codes y Embed Tokens" mermaidId="n:CloudServices" mermaidBaseStyle="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="API REST, Eventos en Tiempo Real,&#xa;Pairing Codes y Embed Tokens" id="1cAB8REOMlht1F2oqI75-20">
          <mxCell parent="1cAB8REOMlht1F2oqI75-19" style="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="73" width="306" x="35" y="45" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="Enlace Inalámbrico LoRa 433 MHz&#xa;(o Tramas Serie en Simulación)" mermaidId="e:LoRaCollar-&gt;LoRaUnit#0" mermaidBaseStyle="curved=1;startArrow=block;startSize=7;endArrow=block;endSize=7;strokeWidth=3.5;endSize=3;startSize=3;strokeColor=light-dark(#333333,#cccccc);html=1;fontSize=16;labelBackgroundColor=light-dark(#E8E8E88D,#2a2a2a8D);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=0.5;entryY=0;" mermaidBaseValue="Enlace Inalámbrico LoRa 433 MHz&#xa;(o Tramas Serie en Simulación)" id="1cAB8REOMlht1F2oqI75-21">
          <mxCell edge="1" parent="EfMPLEM3VQVWRgiW1gu7-0" source="1cAB8REOMlht1F2oqI75-5" style="curved=1;startArrow=block;startSize=3;endArrow=block;endSize=3;strokeWidth=3.5;strokeColor=light-dark(#333333,#cccccc);html=1;fontSize=16;labelBackgroundColor=light-dark(#E8E8E88D,#2a2a2a8D);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=0.5;entryY=0;" target="1cAB8REOMlht1F2oqI75-8">
            <mxGeometry relative="1" as="geometry">
              <Array as="points" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="Bluetooth Low Energy (BLE)" mermaidId="e:BLEMod-&gt;OvenbirdApp#0" mermaidBaseStyle="curved=1;startArrow=block;startSize=7;endArrow=block;endSize=7;strokeWidth=3.5;endSize=3;startSize=3;strokeColor=light-dark(#333333,#cccccc);html=1;fontSize=16;labelBackgroundColor=light-dark(#E8E8E88D,#2a2a2a8D);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=0.5;entryY=0;" mermaidBaseValue="Bluetooth Low Energy (BLE)" id="1cAB8REOMlht1F2oqI75-22">
          <mxCell edge="1" parent="EfMPLEM3VQVWRgiW1gu7-0" source="1cAB8REOMlht1F2oqI75-10" style="curved=1;startArrow=block;startSize=3;endArrow=block;endSize=3;strokeWidth=3.5;strokeColor=light-dark(#333333,#cccccc);html=1;fontSize=16;labelBackgroundColor=light-dark(#E8E8E88D,#2a2a2a8D);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=0.5;entryY=0;" target="1cAB8REOMlht1F2oqI75-13">
            <mxGeometry relative="1" as="geometry">
              <Array as="points" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="HTTPS (TLS)" mermaidId="e:OvenbirdApp-&gt;CloudServices#0" mermaidBaseStyle="curved=1;startArrow=block;startSize=7;endArrow=block;endSize=7;strokeWidth=3.5;endSize=3;startSize=3;strokeColor=light-dark(#333333,#cccccc);html=1;fontSize=16;labelBackgroundColor=light-dark(#E8E8E88D,#2a2a2a8D);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=0.22;entryY=0;" mermaidBaseValue="HTTPS (TLS)" id="1cAB8REOMlht1F2oqI75-23">
          <mxCell edge="1" parent="EfMPLEM3VQVWRgiW1gu7-0" source="1cAB8REOMlht1F2oqI75-13" style="curved=1;startArrow=block;startSize=3;endArrow=block;endSize=3;strokeWidth=3.5;strokeColor=light-dark(#333333,#cccccc);html=1;fontSize=16;labelBackgroundColor=light-dark(#E8E8E88D,#2a2a2a8D);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=0.22;entryY=0;" target="1cAB8REOMlht1F2oqI75-20">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="597" y="950" />
                <mxPoint x="597" y="985" />
                <mxPoint x="597" y="1019" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="HTTPS / HTTP (API REST + Embed Token)" mermaidId="e:Browser-&gt;NestServer#0" mermaidBaseStyle="curved=1;startArrow=block;startSize=7;endArrow=block;endSize=7;strokeWidth=3.5;endSize=3;startSize=3;strokeColor=light-dark(#333333,#cccccc);html=1;fontSize=16;labelBackgroundColor=light-dark(#E8E8E88D,#2a2a2a8D);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);exitX=0.78;exitY=1;entryX=0.5;entryY=0;" mermaidBaseValue="HTTPS / HTTP (API REST + Embed Token)" id="1cAB8REOMlht1F2oqI75-24">
          <mxCell edge="1" parent="EfMPLEM3VQVWRgiW1gu7-0" source="1cAB8REOMlht1F2oqI75-15" style="curved=1;startArrow=block;startSize=3;endArrow=block;endSize=3;strokeWidth=3.5;strokeColor=light-dark(#333333,#cccccc);html=1;fontSize=16;labelBackgroundColor=light-dark(#E8E8E88D,#2a2a2a8D);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);exitX=0.78;exitY=1;entryX=0.5;entryY=0;" target="1cAB8REOMlht1F2oqI75-17">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="1390" y="758" />
                <mxPoint x="1390" y="793" />
                <mxPoint x="1390" y="827" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="HTTPS / SDK (@ovenbird/react)" mermaidId="e:Browser-&gt;CloudServices#0" mermaidBaseStyle="curved=1;startArrow=block;startSize=7;endArrow=block;endSize=7;strokeWidth=3.5;endSize=3;startSize=3;strokeColor=light-dark(#333333,#cccccc);html=1;fontSize=16;labelBackgroundColor=light-dark(#E8E8E88D,#2a2a2a8D);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);exitX=0;exitY=0.93;entryX=0.85;entryY=0;" mermaidBaseValue="HTTPS / SDK (@ovenbird/react)" id="1cAB8REOMlht1F2oqI75-25">
          <mxCell edge="1" parent="EfMPLEM3VQVWRgiW1gu7-0" source="1cAB8REOMlht1F2oqI75-15" style="curved=1;startArrow=block;startSize=3;endArrow=block;endSize=3;strokeWidth=3.5;strokeColor=light-dark(#333333,#cccccc);html=1;fontSize=16;labelBackgroundColor=light-dark(#E8E8E88D,#2a2a2a8D);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);exitX=0;exitY=0.93;entryX=0.85;entryY=0;" target="1cAB8REOMlht1F2oqI75-20">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="924" y="758" />
                <mxPoint x="924" y="793" />
                <mxPoint x="924" y="827" />
                <mxPoint x="924" y="889" />
                <mxPoint x="924" y="950" />
                <mxPoint x="924" y="985" />
                <mxPoint x="924" y="1019" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="HTTPS (@ovenbird/node + clientId/clientSecret)" mermaidId="e:NestServer-&gt;CloudServices#0" mermaidBaseStyle="curved=1;startArrow=block;startSize=7;endArrow=block;endSize=7;strokeWidth=3.5;endSize=3;startSize=3;strokeColor=light-dark(#333333,#cccccc);html=1;fontSize=16;labelBackgroundColor=light-dark(#E8E8E88D,#2a2a2a8D);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);exitX=0.33;exitY=1;entryX=1;entryY=0.26;" mermaidBaseValue="HTTPS (@ovenbird/node + clientId/clientSecret)" id="1cAB8REOMlht1F2oqI75-26">
          <mxCell edge="1" parent="EfMPLEM3VQVWRgiW1gu7-0" source="1cAB8REOMlht1F2oqI75-17" style="curved=1;startArrow=block;startSize=3;endArrow=block;endSize=3;strokeWidth=3.5;strokeColor=light-dark(#333333,#cccccc);html=1;fontSize=16;labelBackgroundColor=light-dark(#E8E8E88D,#2a2a2a8D);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);exitX=0.33;exitY=1;entryX=1;entryY=0.26;" target="1cAB8REOMlht1F2oqI75-20">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="1293" y="950" />
                <mxPoint x="1293" y="985" />
                <mxPoint x="1293" y="1019" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
      </root>
    </mxGraphModel>
  </diagram>
</mxfile>

```

## 3. Consideraciones de configuración, seguridad y entorno
* **Separación de configuración y secretos:** Las credenciales del integrador (`OVENBIRD_CLIENT_ID` y `OVENBIRD_CLIENT_SECRET`), secretos JWT y parámetros de entorno se cargan por variables de entorno (con `.env.example` documentado), sin subir secretos al repositorio ni exponerlos en el frontend ni en proyectos públicos de Wokwi. En el frontend, las URLs se configuran mediante `NEXT_PUBLIC_API_URL` (apuntando a `/api/v1`) y `NEXT_PUBLIC_OVENBIRD_URL`.
* **Aislamiento por *tenant* y pruebas cruzadas (`allowedOrigins`):** Todo el tráfico hacia Ovenbird IoT Cloud opera en el *tenant* asignado al Grupo 6, impidiendo el acceso a dispositivos o datos de otros grupos. Para habilitar pruebas cruzadas (Frontend de otro grupo contra nuestro Backend), se registran en `allowedOrigins` del proyecto de Ovenbird los orígenes locales estándar (`http://localhost:3000`, `http://localhost:3001`) y las URLs desplegadas acordadas.
* **Frontera de seguridad en radio y nube:** En el enlace LoRa/`RadioSim` (Interfaz 1), el acuerdo común entre grupos emplea `DEV_ID` configurable por grupo/collar y verificación de integridad `CRC-16/CCITT-FALSE` sin cifrado/MIC en radio; la identidad criptográfica y credenciales por dispositivo se garantizan en el tramo Unidad ↔ Ovenbird mediante el Perfil BLE v1 (`bridgeToken`) y TLS en HTTPS.
* **Despliegue / ejecución reproducible:** El README documenta cómo ejecutar en local o desplegar el frontend y el backend, cómo probar en Wokwi o con hardware real y cómo ejecutar las pruebas automatizadas.