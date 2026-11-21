# Diagrama de Componentes — Arquitectura General del Sistema (Grupo 6)

## 1. Propósito
Describir los componentes lógicos del sistema completo, sus interfaces provistas/requeridas y su acoplamiento, aplicando la separación entre política y mecanismo y el aislamiento de dependencias de hardware, red y plataforma.

## 2. Diagrama de componentes (Mermaid)

```drawio
<mxfile>
  <diagram id="ZDw0SK1gikXG5xh5zKdy" name="Página-1">
    <mxGraphModel dx="2" dy="1" grid="0" gridSize="10" guides="1" tooltips="0" connect="0" arrows="0" fold="0" page="0" pageScale="1" pageWidth="827" pageHeight="1169" math="0" shadow="0">
      <root>
        <mxCell id="f7rybJZA_sTpJpl8ENu4-0" />
        <mxCell id="f7rybJZA_sTpJpl8ENu4-1" parent="f7rybJZA_sTpJpl8ENu4-0" />
        <UserObject label="" mermaidData="{&#xa;  &quot;data&quot;: &quot;flowchart TB\n    subgraph CollarHW[\&quot;Collar — Arduino Nano v3\&quot;]\n        GpsSrc[\&quot;GPS / Simulador NMEA&lt;br/&gt;(NEO-6M / Ruta GPX)\&quot;]\n        GpsParser[\&quot;Parser GPS&lt;br/&gt;(TinyGPS++)\&quot;]\n        CollarLogic[\&quot;Controlador de Collar&lt;br/&gt;(Telemetría, Comandos, Estado Seguro)\&quot;]\n        RadioIfc{{\&quot;Interfaz Radio\&quot;}}\n        RadioLoRaCollar[\&quot;RadioLoRa&lt;br/&gt;(SX1278 433 MHz)\&quot;]\n        RadioSimCollar[\&quot;RadioSim&lt;br/&gt;(Puerto Serie / Wokwi)\&quot;]\n\n        GpsSrc --&gt; GpsParser --&gt; CollarLogic\n        CollarLogic --&gt; RadioIfc\n        RadioLoRaCollar -. \&quot;implementa\&quot; .-&gt; RadioIfc\n        RadioSimCollar -. \&quot;implementa\&quot; .-&gt; RadioIfc\n    end\n\n    subgraph UnitHW[\&quot;Unidad de Usuario — ESP32\&quot;]\n        RadioIfcUnit{{\&quot;Interfaz Radio\&quot;}}\n        RadioLoRaUnit[\&quot;RadioLoRa\&quot;]\n        RadioSimUnit[\&quot;RadioSim\&quot;]\n        UnitBridge[\&quot;Puente de Enlace y Validación&lt;br/&gt;(Integridad, Duplicados, Filtro Variantes)\&quot;]\n        BleProfile[\&quot;Perfil BLE Ovenbird\&quot;]\n\n        RadioLoRaUnit -. \&quot;implementa\&quot; .-&gt; RadioIfcUnit\n        RadioSimUnit -. \&quot;implementa\&quot; .-&gt; RadioIfcUnit\n        RadioIfcUnit --&gt; UnitBridge --&gt; BleProfile\n    end\n\n    subgraph WebApp[\&quot;Frontend — Next.js\&quot;]\n        AuthUI[\&quot;Módulo Auth UI\&quot;]\n        PetUI[\&quot;Módulo Mascotas &amp; Vinculación UI\&quot;]\n        ShareUI[\&quot;Módulo Compartir y Roles UI&lt;br/&gt;(Variante Grupo 6)\&quot;]\n        MapUI[\&quot;Vista Mapa y Estado en Vivo&lt;br/&gt;(@ovenbird/react)\&quot;]\n    end\n\n    subgraph BackendApp[\&quot;Backend — NestJS\&quot;]\n        AuthMod[\&quot;AuthModule\&quot;]\n        PetsMod[\&quot;PetsModule\&quot;]\n        SharingMod[\&quot;SharingRolesModule&lt;br/&gt;(Variante Grupo 6)\&quot;]\n        DevicesMod[\&quot;DevicesModule\&quot;]\n        OvenbirdMod[\&quot;OvenbirdModule&lt;br/&gt;(@ovenbird/node)\&quot;]\n        PersistenceLayer[\&quot;Capa de Persistencia&lt;br/&gt;(Repositorios + BD)\&quot;]\n    end\n\n    subgraph External[\&quot;Plataforma Externa\&quot;]\n        Mobile[\&quot;App Móvil Ovenbird Smart\&quot;]\n        CloudAPI[\&quot;Ovenbird IoT Cloud&lt;br/&gt;(REST, Eventos, Tokens)\&quot;]\n    end\n\n    RadioIfc &lt;== \&quot;Trama LoRa / Serie acordada\&quot; ==&gt; RadioIfcUnit\n    BleProfile &lt;== \&quot;BLE\&quot; ==&gt; Mobile\n    Mobile &lt;== \&quot;HTTPS\&quot; ==&gt; CloudAPI\n\n    AuthUI --&gt; AuthMod\n    PetUI --&gt; PetsMod\n    PetUI --&gt; DevicesMod\n    ShareUI --&gt; SharingMod\n    MapUI --&gt; DevicesMod\n    MapUI -. \&quot;getToken() -&gt; /embed-token\&quot; .-&gt; DevicesMod\n    MapUI &lt;== \&quot;SDK @ovenbird/react\&quot; ==&gt; CloudAPI\n\n    AuthMod --&gt; PersistenceLayer\n    PetsMod --&gt; SharingMod\n    PetsMod --&gt; PersistenceLayer\n    SharingMod --&gt; PersistenceLayer\n    DevicesMod --&gt; SharingMod\n    DevicesMod --&gt; OvenbirdMod\n    DevicesMod --&gt; PersistenceLayer\n    OvenbirdMod --&gt; CloudAPI&quot;,&#xa;  &quot;config&quot;: null&#xa;}" id="z7rqpkA1AwUDjKBjntzj-0">
          <mxCell connectable="0" parent="f7rybJZA_sTpJpl8ENu4-1" style="group;transparentBounds=1;editIcon=1;lockedGroup=0;groupPadding=10;" vertex="1">
            <mxGeometry as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="Collar — Arduino Nano v3" mermaidId="n:CollarHW" mermaidBaseStyle="html=1;whiteSpace=wrap;strokeWidth=1;verticalAlign=top;fillColor=light-dark(#ffffde,#1f2020);strokeColor=light-dark(#aaaa33,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="Collar — Arduino Nano v3" id="f7rybJZA_sTpJpl8ENu4-2">
          <mxCell parent="z7rqpkA1AwUDjKBjntzj-0" style="html=1;whiteSpace=wrap;strokeWidth=1;verticalAlign=top;fillColor=light-dark(#ffffde,#1f2020);strokeColor=light-dark(#aaaa33,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="530" width="923" x="908" y="10" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="GPS / Simulador NMEA&#xa;(NEO-6M / Ruta GPX)" mermaidId="n:GpsSrc" mermaidBaseStyle="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="GPS / Simulador NMEA&#xa;(NEO-6M / Ruta GPX)" id="f7rybJZA_sTpJpl8ENu4-3">
          <mxCell parent="f7rybJZA_sTpJpl8ENu4-2" style="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="73" width="221" x="606" y="45" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="Parser GPS&#xa;(TinyGPS++)" mermaidId="n:GpsParser" mermaidBaseStyle="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="Parser GPS&#xa;(TinyGPS++)" id="f7rybJZA_sTpJpl8ENu4-4">
          <mxCell parent="f7rybJZA_sTpJpl8ENu4-2" style="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="73" width="146" x="643" y="168" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="Controlador de Collar&#xa;(Telemetría, Comandos, Estado Seguro)" mermaidId="n:CollarLogic" mermaidBaseStyle="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="Controlador de Collar&#xa;(Telemetría, Comandos, Estado Seguro)" id="f7rybJZA_sTpJpl8ENu4-5">
          <mxCell parent="f7rybJZA_sTpJpl8ENu4-2" style="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="73" width="343" x="545" y="291" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="Interfaz Radio" mermaidId="n:RadioIfc" mermaidBaseStyle="html=1;shape=hexagon;perimeter=hexagonPerimeter2;fixedSize=1;size=9.75;strokeWidth=1;whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="Interfaz Radio" id="f7rybJZA_sTpJpl8ENu4-6">
          <mxCell parent="f7rybJZA_sTpJpl8ENu4-2" style="html=1;shape=hexagon;perimeter=hexagonPerimeter2;fixedSize=1;size=9.75;strokeWidth=1;whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="39" width="135" x="277" y="466" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="RadioLoRa&#xa;(SX1278 433 MHz)" mermaidId="n:RadioLoRaCollar" mermaidBaseStyle="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="RadioLoRa&#xa;(SX1278 433 MHz)" id="f7rybJZA_sTpJpl8ENu4-7">
          <mxCell parent="f7rybJZA_sTpJpl8ENu4-2" style="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="73" width="186" x="309" y="291" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="RadioSim&#xa;(Puerto Serie / Wokwi)" mermaidId="n:RadioSimCollar" mermaidBaseStyle="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="RadioSim&#xa;(Puerto Serie / Wokwi)" id="f7rybJZA_sTpJpl8ENu4-8">
          <mxCell parent="f7rybJZA_sTpJpl8ENu4-2" style="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="73" width="224" x="35" y="291" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:GpsSrc-&gt;GpsParser#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=0.5;entryY=0;" mermaidBaseValue="" id="f7rybJZA_sTpJpl8ENu4-40">
          <mxCell edge="1" parent="f7rybJZA_sTpJpl8ENu4-2" source="f7rybJZA_sTpJpl8ENu4-3" style="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=0.5;entryY=0;" target="f7rybJZA_sTpJpl8ENu4-4">
            <mxGeometry relative="1" as="geometry">
              <Array as="points" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:GpsParser-&gt;CollarLogic#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=0.5;entryY=0;" mermaidBaseValue="" id="f7rybJZA_sTpJpl8ENu4-41">
          <mxCell edge="1" parent="f7rybJZA_sTpJpl8ENu4-2" source="f7rybJZA_sTpJpl8ENu4-4" style="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=0.5;entryY=0;" target="f7rybJZA_sTpJpl8ENu4-5">
            <mxGeometry relative="1" as="geometry">
              <Array as="points" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:CollarLogic-&gt;RadioIfc#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=1;entryY=0.26;" mermaidBaseValue="" id="f7rybJZA_sTpJpl8ENu4-42">
          <mxCell edge="1" parent="f7rybJZA_sTpJpl8ENu4-2" source="f7rybJZA_sTpJpl8ENu4-5" style="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=1;entryY=0.26;" target="f7rybJZA_sTpJpl8ENu4-6">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="716" y="399" />
                <mxPoint x="716" y="433" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="implementa" mermaidId="e:RadioLoRaCollar-&gt;RadioIfc#0" mermaidBaseStyle="curved=1;dashed=1;dashPattern=2 3;fixDash=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);html=1;fontSize=16;labelBackgroundColor=light-dark(#E8E8E88D,#2a2a2a8D);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=0.66;entryY=0;" mermaidBaseValue="implementa" id="f7rybJZA_sTpJpl8ENu4-43">
          <mxCell edge="1" parent="f7rybJZA_sTpJpl8ENu4-2" source="f7rybJZA_sTpJpl8ENu4-7" style="curved=1;dashed=1;dashPattern=2 3;fixDash=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);html=1;fontSize=16;labelBackgroundColor=light-dark(#E8E8E88D,#2a2a2a8D);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=0.66;entryY=0;" target="f7rybJZA_sTpJpl8ENu4-6">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="402" y="399" />
                <mxPoint x="402" y="433" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="implementa" mermaidId="e:RadioSimCollar-&gt;RadioIfc#0" mermaidBaseStyle="curved=1;dashed=1;dashPattern=2 3;fixDash=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);html=1;fontSize=16;labelBackgroundColor=light-dark(#E8E8E88D,#2a2a2a8D);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=0;entryY=0.03;" mermaidBaseValue="implementa" id="f7rybJZA_sTpJpl8ENu4-44">
          <mxCell edge="1" parent="f7rybJZA_sTpJpl8ENu4-2" source="f7rybJZA_sTpJpl8ENu4-8" style="curved=1;dashed=1;dashPattern=2 3;fixDash=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);html=1;fontSize=16;labelBackgroundColor=light-dark(#E8E8E88D,#2a2a2a8D);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=0;entryY=0.03;" target="f7rybJZA_sTpJpl8ENu4-6">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="147" y="399" />
                <mxPoint x="147" y="433" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="Unidad de Usuario — ESP32" mermaidId="n:UnitHW" mermaidBaseStyle="html=1;whiteSpace=wrap;strokeWidth=1;verticalAlign=top;fillColor=light-dark(#ffffde,#1f2020);strokeColor=light-dark(#aaaa33,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="Unidad de Usuario — ESP32" id="f7rybJZA_sTpJpl8ENu4-9">
          <mxCell parent="z7rqpkA1AwUDjKBjntzj-0" style="html=1;whiteSpace=wrap;strokeWidth=1;verticalAlign=top;fillColor=light-dark(#ffffde,#1f2020);strokeColor=light-dark(#aaaa33,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="578" width="539" x="10" y="423" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="Interfaz Radio" mermaidId="n:RadioIfcUnit" mermaidBaseStyle="html=1;shape=hexagon;perimeter=hexagonPerimeter2;fixedSize=1;size=9.75;strokeWidth=1;whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="Interfaz Radio" id="f7rybJZA_sTpJpl8ENu4-10">
          <mxCell parent="f7rybJZA_sTpJpl8ENu4-9" style="html=1;shape=hexagon;perimeter=hexagonPerimeter2;fixedSize=1;size=9.75;strokeWidth=1;whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="39" width="135" x="260" y="193" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="RadioLoRa" mermaidId="n:RadioLoRaUnit" mermaidBaseStyle="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="RadioLoRa" id="f7rybJZA_sTpJpl8ENu4-11">
          <mxCell parent="f7rybJZA_sTpJpl8ENu4-9" style="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="54" width="134" x="210" y="45" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="RadioSim" mermaidId="n:RadioSimUnit" mermaidBaseStyle="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="RadioSim" id="f7rybJZA_sTpJpl8ENu4-12">
          <mxCell parent="f7rybJZA_sTpJpl8ENu4-9" style="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="54" width="125" x="35" y="45" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="Puente de Enlace y Validación&#xa;(Integridad, Duplicados, Filtro Variantes)" mermaidId="n:UnitBridge" mermaidBaseStyle="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="Puente de Enlace y Validación&#xa;(Integridad, Duplicados, Filtro Variantes)" id="f7rybJZA_sTpJpl8ENu4-13">
          <mxCell parent="f7rybJZA_sTpJpl8ENu4-9" style="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="73" width="353" x="151" y="307" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="Perfil BLE Ovenbird" mermaidId="n:BleProfile" mermaidBaseStyle="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="Perfil BLE Ovenbird" id="f7rybJZA_sTpJpl8ENu4-14">
          <mxCell parent="f7rybJZA_sTpJpl8ENu4-9" style="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="54" width="198" x="229" y="499" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="implementa" mermaidId="e:RadioLoRaUnit-&gt;RadioIfcUnit#0" mermaidBaseStyle="curved=1;dashed=1;dashPattern=2 3;fixDash=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);html=1;fontSize=16;labelBackgroundColor=light-dark(#E8E8E88D,#2a2a2a8D);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=0.36;entryY=0;" mermaidBaseValue="implementa" id="f7rybJZA_sTpJpl8ENu4-45">
          <mxCell edge="1" parent="f7rybJZA_sTpJpl8ENu4-9" source="f7rybJZA_sTpJpl8ENu4-11" style="curved=1;dashed=1;dashPattern=2 3;fixDash=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);html=1;fontSize=16;labelBackgroundColor=light-dark(#E8E8E88D,#2a2a2a8D);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=0.36;entryY=0;" target="f7rybJZA_sTpJpl8ENu4-10">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="277" y="124" />
                <mxPoint x="277" y="159" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="implementa" mermaidId="e:RadioSimUnit-&gt;RadioIfcUnit#0" mermaidBaseStyle="curved=1;dashed=1;dashPattern=2 3;fixDash=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);html=1;fontSize=16;labelBackgroundColor=light-dark(#E8E8E88D,#2a2a2a8D);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=0;entryY=0.1;" mermaidBaseValue="implementa" id="f7rybJZA_sTpJpl8ENu4-46">
          <mxCell edge="1" parent="f7rybJZA_sTpJpl8ENu4-9" source="f7rybJZA_sTpJpl8ENu4-12" style="curved=1;dashed=1;dashPattern=2 3;fixDash=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);html=1;fontSize=16;labelBackgroundColor=light-dark(#E8E8E88D,#2a2a2a8D);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=0;entryY=0.1;" target="f7rybJZA_sTpJpl8ENu4-10">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="98" y="124" />
                <mxPoint x="98" y="159" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:RadioIfcUnit-&gt;UnitBridge#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=0.5;entryY=0;" mermaidBaseValue="" id="f7rybJZA_sTpJpl8ENu4-47">
          <mxCell edge="1" parent="f7rybJZA_sTpJpl8ENu4-9" source="f7rybJZA_sTpJpl8ENu4-10" style="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=0.5;entryY=0;" target="f7rybJZA_sTpJpl8ENu4-13">
            <mxGeometry relative="1" as="geometry">
              <Array as="points" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:UnitBridge-&gt;BleProfile#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=0.5;entryY=0;" mermaidBaseValue="" id="f7rybJZA_sTpJpl8ENu4-48">
          <mxCell edge="1" parent="f7rybJZA_sTpJpl8ENu4-9" source="f7rybJZA_sTpJpl8ENu4-13" style="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=0.5;entryY=0;" target="f7rybJZA_sTpJpl8ENu4-14">
            <mxGeometry relative="1" as="geometry">
              <Array as="points" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="Frontend — Next.js" mermaidId="n:WebApp" mermaidBaseStyle="html=1;whiteSpace=wrap;strokeWidth=1;verticalAlign=top;fillColor=light-dark(#ffffde,#1f2020);strokeColor=light-dark(#aaaa33,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="Frontend — Next.js" id="f7rybJZA_sTpJpl8ENu4-15">
          <mxCell parent="z7rqpkA1AwUDjKBjntzj-0" style="html=1;whiteSpace=wrap;strokeWidth=1;verticalAlign=top;fillColor=light-dark(#ffffde,#1f2020);strokeColor=light-dark(#aaaa33,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="143" width="1227" x="707" y="685" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="Módulo Auth UI" mermaidId="n:AuthUI" mermaidBaseStyle="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="Módulo Auth UI" id="f7rybJZA_sTpJpl8ENu4-16">
          <mxCell parent="f7rybJZA_sTpJpl8ENu4-15" style="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="54" width="168" x="1024" y="55" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="Módulo Mascotas &amp; Vinculación UI" mermaidId="n:PetUI" mermaidBaseStyle="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="Módulo Mascotas &amp; Vinculación UI" id="f7rybJZA_sTpJpl8ENu4-17">
          <mxCell parent="f7rybJZA_sTpJpl8ENu4-15" style="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="54" width="302" x="662" y="55" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="Módulo Compartir y Roles UI&#xa;(Variante Grupo 6)" mermaidId="n:ShareUI" mermaidBaseStyle="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="Módulo Compartir y Roles UI&#xa;(Variante Grupo 6)" id="f7rybJZA_sTpJpl8ENu4-18">
          <mxCell parent="f7rybJZA_sTpJpl8ENu4-15" style="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="73" width="262" x="350" y="45" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="Vista Mapa y Estado en Vivo&#xa;(@ovenbird/react)" mermaidId="n:MapUI" mermaidBaseStyle="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="Vista Mapa y Estado en Vivo&#xa;(@ovenbird/react)" id="f7rybJZA_sTpJpl8ENu4-19">
          <mxCell parent="f7rybJZA_sTpJpl8ENu4-15" style="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="73" width="259" x="35" y="45" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="Backend — NestJS" mermaidId="n:BackendApp" mermaidBaseStyle="html=1;whiteSpace=wrap;strokeWidth=1;verticalAlign=top;fillColor=light-dark(#ffffde,#1f2020);strokeColor=light-dark(#aaaa33,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="Backend — NestJS" id="f7rybJZA_sTpJpl8ENu4-20">
          <mxCell parent="z7rqpkA1AwUDjKBjntzj-0" style="html=1;whiteSpace=wrap;strokeWidth=1;verticalAlign=top;fillColor=light-dark(#ffffde,#1f2020);strokeColor=light-dark(#aaaa33,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="458" width="1071" x="851" y="877" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="AuthModule" mermaidId="n:AuthMod" mermaidBaseStyle="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="AuthModule" id="f7rybJZA_sTpJpl8ENu4-21">
          <mxCell parent="f7rybJZA_sTpJpl8ENu4-20" style="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="54" width="144" x="892" y="45" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="PetsModule" mermaidId="n:PetsMod" mermaidBaseStyle="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="PetsModule" id="f7rybJZA_sTpJpl8ENu4-22">
          <mxCell parent="f7rybJZA_sTpJpl8ENu4-20" style="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="54" width="141" x="655" y="45" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="SharingRolesModule&#xa;(Variante Grupo 6)" mermaidId="n:SharingMod" mermaidBaseStyle="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="SharingRolesModule&#xa;(Variante Grupo 6)" id="f7rybJZA_sTpJpl8ENu4-23">
          <mxCell parent="f7rybJZA_sTpJpl8ENu4-20" style="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="73" width="201" x="363" y="218" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="DevicesModule" mermaidId="n:DevicesMod" mermaidBaseStyle="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="DevicesModule" id="f7rybJZA_sTpJpl8ENu4-24">
          <mxCell parent="f7rybJZA_sTpJpl8ENu4-20" style="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="54" width="165" x="178" y="45" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="OvenbirdModule&#xa;(@ovenbird/node)" mermaidId="n:OvenbirdMod" mermaidBaseStyle="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="OvenbirdModule&#xa;(@ovenbird/node)" id="f7rybJZA_sTpJpl8ENu4-25">
          <mxCell parent="f7rybJZA_sTpJpl8ENu4-20" style="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="73" width="190" x="35" y="218" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="Capa de Persistencia&#xa;(Repositorios + BD)" mermaidId="n:PersistenceLayer" mermaidBaseStyle="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="Capa de Persistencia&#xa;(Repositorios + BD)" id="f7rybJZA_sTpJpl8ENu4-26">
          <mxCell parent="f7rybJZA_sTpJpl8ENu4-20" style="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="73" width="208" x="554" y="360" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:AuthMod-&gt;PersistenceLayer#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=1;entryY=0.16;" mermaidBaseValue="" id="f7rybJZA_sTpJpl8ENu4-49">
          <mxCell edge="1" parent="f7rybJZA_sTpJpl8ENu4-20" source="f7rybJZA_sTpJpl8ENu4-21" style="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=1;entryY=0.16;" target="f7rybJZA_sTpJpl8ENu4-26">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="964" y="124" />
                <mxPoint x="964" y="159" />
                <mxPoint x="964" y="193" />
                <mxPoint x="964" y="255" />
                <mxPoint x="964" y="326" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:PetsMod-&gt;SharingMod#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0;exitY=0.72;entryX=0.39;entryY=0;" mermaidBaseValue="" id="f7rybJZA_sTpJpl8ENu4-50">
          <mxCell edge="1" parent="f7rybJZA_sTpJpl8ENu4-20" source="f7rybJZA_sTpJpl8ENu4-22" style="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0;exitY=0.72;entryX=0.39;entryY=0;" target="f7rybJZA_sTpJpl8ENu4-23">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="426" y="124" />
                <mxPoint x="426" y="159" />
                <mxPoint x="426" y="193" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:PetsMod-&gt;PersistenceLayer#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=0.66;entryY=0;" mermaidBaseValue="" id="f7rybJZA_sTpJpl8ENu4-51">
          <mxCell edge="1" parent="f7rybJZA_sTpJpl8ENu4-20" source="f7rybJZA_sTpJpl8ENu4-22" style="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=0.66;entryY=0;" target="f7rybJZA_sTpJpl8ENu4-26">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="725" y="124" />
                <mxPoint x="725" y="159" />
                <mxPoint x="725" y="193" />
                <mxPoint x="725" y="255" />
                <mxPoint x="725" y="326" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:SharingMod-&gt;PersistenceLayer#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=0.02;entryY=0;" mermaidBaseValue="" id="f7rybJZA_sTpJpl8ENu4-52">
          <mxCell edge="1" parent="f7rybJZA_sTpJpl8ENu4-20" source="f7rybJZA_sTpJpl8ENu4-23" style="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=0.02;entryY=0;" target="f7rybJZA_sTpJpl8ENu4-26">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="463" y="326" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:DevicesMod-&gt;SharingMod#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0.96;exitY=1;entryX=0.33;entryY=0;" mermaidBaseValue="" id="f7rybJZA_sTpJpl8ENu4-53">
          <mxCell edge="1" parent="f7rybJZA_sTpJpl8ENu4-20" source="f7rybJZA_sTpJpl8ENu4-24" style="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0.96;exitY=1;entryX=0.33;entryY=0;" target="f7rybJZA_sTpJpl8ENu4-23">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="406" y="124" />
                <mxPoint x="406" y="159" />
                <mxPoint x="406" y="193" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:DevicesMod-&gt;OvenbirdMod#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0.09;exitY=1;entryX=0.5;entryY=0;" mermaidBaseValue="" id="f7rybJZA_sTpJpl8ENu4-54">
          <mxCell edge="1" parent="f7rybJZA_sTpJpl8ENu4-20" source="f7rybJZA_sTpJpl8ENu4-24" style="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0.09;exitY=1;entryX=0.5;entryY=0;" target="f7rybJZA_sTpJpl8ENu4-25">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="130" y="124" />
                <mxPoint x="130" y="159" />
                <mxPoint x="130" y="193" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:DevicesMod-&gt;PersistenceLayer#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=0;entryY=0.25;" mermaidBaseValue="" id="f7rybJZA_sTpJpl8ENu4-55">
          <mxCell edge="1" parent="f7rybJZA_sTpJpl8ENu4-20" source="f7rybJZA_sTpJpl8ENu4-24" style="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=0;entryY=0.25;" target="f7rybJZA_sTpJpl8ENu4-26">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="260" y="124" />
                <mxPoint x="260" y="159" />
                <mxPoint x="260" y="193" />
                <mxPoint x="260" y="255" />
                <mxPoint x="260" y="326" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="Plataforma Externa" mermaidId="n:External" mermaidBaseStyle="html=1;whiteSpace=wrap;strokeWidth=1;verticalAlign=top;fillColor=light-dark(#ffffde,#1f2020);strokeColor=light-dark(#aaaa33,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="Plataforma Externa" id="f7rybJZA_sTpJpl8ENu4-27">
          <mxCell parent="z7rqpkA1AwUDjKBjntzj-0" style="html=1;whiteSpace=wrap;strokeWidth=1;verticalAlign=top;fillColor=light-dark(#ffffde,#1f2020);strokeColor=light-dark(#aaaa33,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="275" width="495" x="180" y="1060" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="App Móvil Ovenbird Smart" mermaidId="n:Mobile" mermaidBaseStyle="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="App Móvil Ovenbird Smart" id="f7rybJZA_sTpJpl8ENu4-28">
          <mxCell parent="f7rybJZA_sTpJpl8ENu4-27" style="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="54" width="245" x="35" y="45" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="Ovenbird IoT Cloud&#xa;(REST, Eventos, Tokens)" mermaidId="n:CloudAPI" mermaidBaseStyle="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="Ovenbird IoT Cloud&#xa;(REST, Eventos, Tokens)" id="f7rybJZA_sTpJpl8ENu4-29">
          <mxCell parent="f7rybJZA_sTpJpl8ENu4-27" style="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="73" width="228" x="232" y="177" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="HTTPS" mermaidId="e:Mobile-&gt;CloudAPI#0" mermaidBaseStyle="curved=1;startArrow=block;startSize=7;endArrow=block;endSize=7;strokeWidth=3.5;endSize=3;startSize=3;strokeColor=light-dark(#333333,#cccccc);html=1;fontSize=16;labelBackgroundColor=light-dark(#E8E8E88D,#2a2a2a8D);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=0.07;entryY=0;" mermaidBaseValue="HTTPS" id="f7rybJZA_sTpJpl8ENu4-56">
          <mxCell edge="1" parent="f7rybJZA_sTpJpl8ENu4-27" source="f7rybJZA_sTpJpl8ENu4-28" style="curved=1;startArrow=block;startSize=3;endArrow=block;endSize=3;strokeWidth=3.5;strokeColor=light-dark(#333333,#cccccc);html=1;fontSize=16;labelBackgroundColor=light-dark(#E8E8E88D,#2a2a2a8D);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=0.07;entryY=0;" target="f7rybJZA_sTpJpl8ENu4-29">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="158" y="143" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="Trama LoRa / Serie acordada" mermaidId="e:RadioIfc-&gt;RadioIfcUnit#0" mermaidBaseStyle="curved=1;startArrow=block;startSize=7;endArrow=block;endSize=7;strokeWidth=3.5;endSize=3;startSize=3;strokeColor=light-dark(#333333,#cccccc);html=1;fontSize=16;labelBackgroundColor=light-dark(#E8E8E88D,#2a2a2a8D);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=0.81;entryY=0;" mermaidBaseValue="Trama LoRa / Serie acordada" id="f7rybJZA_sTpJpl8ENu4-30">
          <mxCell edge="1" parent="z7rqpkA1AwUDjKBjntzj-0" source="f7rybJZA_sTpJpl8ENu4-6" style="curved=1;startArrow=block;startSize=3;endArrow=block;endSize=3;strokeWidth=3.5;strokeColor=light-dark(#333333,#cccccc);html=1;fontSize=16;labelBackgroundColor=light-dark(#E8E8E88D,#2a2a2a8D);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=0.81;entryY=0;" target="f7rybJZA_sTpJpl8ENu4-10">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="1253" y="547" />
                <mxPoint x="454" y="582" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="BLE" mermaidId="e:BleProfile-&gt;Mobile#0" mermaidBaseStyle="curved=1;startArrow=block;startSize=7;endArrow=block;endSize=7;strokeWidth=3.5;endSize=3;startSize=3;strokeColor=light-dark(#333333,#cccccc);html=1;fontSize=16;labelBackgroundColor=light-dark(#E8E8E88D,#2a2a2a8D);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=0.5;entryY=0;" mermaidBaseValue="BLE" id="f7rybJZA_sTpJpl8ENu4-31">
          <mxCell edge="1" parent="z7rqpkA1AwUDjKBjntzj-0" source="f7rybJZA_sTpJpl8ENu4-14" style="curved=1;startArrow=block;startSize=3;endArrow=block;endSize=3;strokeWidth=3.5;strokeColor=light-dark(#333333,#cccccc);html=1;fontSize=16;labelBackgroundColor=light-dark(#E8E8E88D,#2a2a2a8D);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=0.5;entryY=0;" target="f7rybJZA_sTpJpl8ENu4-28">
            <mxGeometry relative="1" as="geometry">
              <Array as="points" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:AuthUI-&gt;AuthMod#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=0.5;entryY=0;" mermaidBaseValue="" id="f7rybJZA_sTpJpl8ENu4-32">
          <mxCell edge="1" parent="z7rqpkA1AwUDjKBjntzj-0" source="f7rybJZA_sTpJpl8ENu4-16" style="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=0.5;entryY=0;" target="f7rybJZA_sTpJpl8ENu4-21">
            <mxGeometry relative="1" as="geometry">
              <Array as="points" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:PetUI-&gt;PetsMod#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0.58;exitY=1;entryX=0.5;entryY=0;" mermaidBaseValue="" id="f7rybJZA_sTpJpl8ENu4-33">
          <mxCell edge="1" parent="z7rqpkA1AwUDjKBjntzj-0" source="f7rybJZA_sTpJpl8ENu4-17" style="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0.58;exitY=1;entryX=0.5;entryY=0;" target="f7rybJZA_sTpJpl8ENu4-22">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="1576" y="828" />
                <mxPoint x="1576" y="863" />
                <mxPoint x="1576" y="897" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:PetUI-&gt;DevicesMod#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0.12;exitY=1;entryX=0.96;entryY=0;" mermaidBaseValue="" id="f7rybJZA_sTpJpl8ENu4-34">
          <mxCell edge="1" parent="z7rqpkA1AwUDjKBjntzj-0" source="f7rybJZA_sTpJpl8ENu4-17" style="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0.12;exitY=1;entryX=0.96;entryY=0;" target="f7rybJZA_sTpJpl8ENu4-24">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="1257" y="828" />
                <mxPoint x="1257" y="863" />
                <mxPoint x="1257" y="897" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:ShareUI-&gt;SharingMod#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0.85;exitY=1;entryX=0.59;entryY=0;" mermaidBaseValue="" id="f7rybJZA_sTpJpl8ENu4-35">
          <mxCell edge="1" parent="z7rqpkA1AwUDjKBjntzj-0" source="f7rybJZA_sTpJpl8ENu4-18" style="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0.85;exitY=1;entryX=0.59;entryY=0;" target="f7rybJZA_sTpJpl8ENu4-23">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="1344" y="828" />
                <mxPoint x="1344" y="863" />
                <mxPoint x="1344" y="897" />
                <mxPoint x="1344" y="949" />
                <mxPoint x="1344" y="1001" />
                <mxPoint x="1344" y="1036" />
                <mxPoint x="1344" y="1070" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:MapUI-&gt;DevicesMod#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0.96;exitY=1;entryX=0.38;entryY=0;" mermaidBaseValue="" id="f7rybJZA_sTpJpl8ENu4-36">
          <mxCell edge="1" parent="z7rqpkA1AwUDjKBjntzj-0" source="f7rybJZA_sTpJpl8ENu4-19" style="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0.96;exitY=1;entryX=0.38;entryY=0;" target="f7rybJZA_sTpJpl8ENu4-24">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="1073" y="828" />
                <mxPoint x="1073" y="863" />
                <mxPoint x="1073" y="897" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="getToken() -&gt; /embed-token" mermaidId="e:MapUI-&gt;DevicesMod#1" mermaidBaseStyle="curved=1;dashed=1;dashPattern=2 3;fixDash=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);html=1;fontSize=16;labelBackgroundColor=light-dark(#E8E8E88D,#2a2a2a8D);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);exitX=0.68;exitY=1;entryX=0;entryY=0;" mermaidBaseValue="getToken() -&gt; /embed-token" id="f7rybJZA_sTpJpl8ENu4-37">
          <mxCell edge="1" parent="z7rqpkA1AwUDjKBjntzj-0" source="f7rybJZA_sTpJpl8ENu4-19" style="curved=1;dashed=1;dashPattern=2 3;fixDash=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);html=1;fontSize=16;labelBackgroundColor=light-dark(#E8E8E88D,#2a2a2a8D);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);exitX=0.68;exitY=1;entryX=0;entryY=0;" target="f7rybJZA_sTpJpl8ENu4-24">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="951" y="828" />
                <mxPoint x="951" y="863" />
                <mxPoint x="951" y="897" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="SDK @ovenbird/react" mermaidId="e:MapUI-&gt;CloudAPI#0" mermaidBaseStyle="curved=1;startArrow=block;startSize=7;endArrow=block;endSize=7;strokeWidth=3.5;endSize=3;startSize=3;strokeColor=light-dark(#333333,#cccccc);html=1;fontSize=16;labelBackgroundColor=light-dark(#E8E8E88D,#2a2a2a8D);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);exitX=0.15;exitY=1;entryX=0.93;entryY=0;" mermaidBaseValue="SDK @ovenbird/react" id="f7rybJZA_sTpJpl8ENu4-38">
          <mxCell edge="1" parent="z7rqpkA1AwUDjKBjntzj-0" source="f7rybJZA_sTpJpl8ENu4-19" style="curved=1;startArrow=block;startSize=3;endArrow=block;endSize=3;strokeWidth=3.5;strokeColor=light-dark(#333333,#cccccc);html=1;fontSize=16;labelBackgroundColor=light-dark(#E8E8E88D,#2a2a2a8D);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);exitX=0.15;exitY=1;entryX=0.93;entryY=0;" target="f7rybJZA_sTpJpl8ENu4-29">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="719" y="828" />
                <mxPoint x="719" y="863" />
                <mxPoint x="719" y="897" />
                <mxPoint x="719" y="949" />
                <mxPoint x="719" y="1001" />
                <mxPoint x="719" y="1036" />
                <mxPoint x="719" y="1070" />
                <mxPoint x="719" y="1132" />
                <mxPoint x="719" y="1203" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:OvenbirdMod-&gt;CloudAPI#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=1;entryY=0.26;" mermaidBaseValue="" id="f7rybJZA_sTpJpl8ENu4-39">
          <mxCell edge="1" parent="z7rqpkA1AwUDjKBjntzj-0" source="f7rybJZA_sTpJpl8ENu4-25" style="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=1;entryY=0.26;" target="f7rybJZA_sTpJpl8ENu4-29">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="981" y="1203" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
      </root>
    </mxGraphModel>
  </diagram>
</mxfile>

```

## 3. Decisiones de modularidad e interoperabilidad
* **Aislamiento de hardware en el collar:** Tanto el GPS (real o NMEA simulado) como la capa `Radio` (`RadioLoRa` y `RadioSim`) quedan encapsulados detrás de interfaces para permitir pruebas en simulación sin depender del hardware físico ni filtrar secretos en Wokwi.
* **Compatibilidad entre grupos:** Cualquier collar con la trama acordada puede comunicarse con cualquier unidad de otro grupo, y cualquier extensión desconocida se ignora sin interrumpir el flujo base.
* **Encapsulación de la variante en el backend y frontend:** `SharingRolesModule` y `ShareUI` concentran la gestión de roles, permisos y vigencias temporales sin alterar los contratos básicos de mascotas y dispositivos compartidos con otros grupos.
* **Uso exclusivo del SDK para la nube:** El backend habla con Ovenbird IoT Cloud únicamente mediante `@ovenbird/node` y el frontend usa `@ovenbird/react` obteniendo tokens de corta duración desde el backend.