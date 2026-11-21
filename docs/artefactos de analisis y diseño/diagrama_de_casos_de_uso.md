# Diagrama de Casos de Uso — Sistema IoT de Seguimiento de Mascotas (Grupo 6)

## 1. Propósito del artefacto
Presentar de forma gráfica y estructurada las funcionalidades del sistema desde la perspectiva de los actores humanos, dispositivos y plataformas externas involucradas, destacando tanto el flujo base del producto como la variante **Compartir mascota y roles** asignada al **Grupo 6 (Rodríguez)**.

## 2. Actores del sistema

* **Dueño de mascota (`Dueño`):** Usuario autenticado propietario de una o más mascotas. Gestiona su perfil/sesión, administra mascotas, empareja/vincula y desvincula dispositivos, consulta ubicación y estado en vivo, y comparte el acceso a una mascota otorgando roles/permisos y vigencia temporal (así como revocando o modificando accesos).
* **Usuario invitado (`Invitado` — Familiar / Paseador):** Usuario autenticado que recibe acceso compartido a una mascota con un rol determinado y, opcionalmente, por un tiempo limitado. Solo puede ejecutar las acciones permitidas por su rol vigente y dentro de la ventana de vigencia.
* **Collar (`Arduino Nano`):** Dispositivo de campo del grupo (Arduino Nano v3 + GPS u-blox NEO-6M / ruta NMEA simulada + radio LoRa SX1278 / `RadioSim` + buzzer/LED). Obtiene posición, transmite telemetría periódica y atiende comandos recibidos por radio.
* **Unidad de usuario (`ESP32`):** Dispositivo puente (Wemos D1 R32 + LoRa + BLE) que recibe tramas del collar, valida integridad, expone datos/comandos vía perfil BLE y se comunica con la app móvil.
* **App móvil Ovenbird Smart:** Aplicación provista por la cátedra que vincula unidades por BLE, envía telemetría/eventos a la nube y reenvía comandos.
* **Ovenbird IoT Cloud:** Plataforma IoT provista por la cátedra (API REST, SDK `@ovenbird/node` y `@ovenbird/react`, códigos de emparejamiento, tokens de embebido y puntos de datos `ob.lora.unit`).

## 3. Diagrama de casos de uso (Mermaid)

```drawio
<mxfile>
  <diagram id="tkcIF8DpYzmBsr9oYR4J" name="Página-1">
    <mxGraphModel dx="2" dy="1" grid="0" gridSize="10" guides="1" tooltips="0" connect="0" arrows="0" fold="0" page="0" pageScale="1" pageWidth="827" pageHeight="1169" math="0" shadow="0">
      <root>
        <mxCell id="Xt_ieswCtoyu1SVGQOss-0" />
        <mxCell id="Xt_ieswCtoyu1SVGQOss-1" parent="Xt_ieswCtoyu1SVGQOss-0" />
        <UserObject label="" mermaidData="{&#xa;  &quot;data&quot;: &quot;flowchart LR\n    subgraph Actores_Humanos[\&quot;Actores\&quot;]\n        Owner([\&quot;Dueño de Mascota\&quot;])\n        Guest([\&quot;Usuario Invitado&lt;br/&gt;(Familiar / Paseador)\&quot;])\n    end\n\n    subgraph Sistemas_Externos[\&quot;Sistemas y Dispositivos\&quot;]\n        Collar([\&quot;Collar&lt;br/&gt;(Arduino Nano)\&quot;])\n        Unit([\&quot;Unidad de Usuario&lt;br/&gt;(ESP32)\&quot;])\n        MobileApp([\&quot;App Móvil&lt;br/&gt;Ovenbird Smart\&quot;])\n        Cloud([\&quot;Ovenbird IoT Cloud&lt;br/&gt;(@ovenbird/node &amp; react)\&quot;])\n    end\n\n    subgraph Sistema_Web_Backend[\&quot;Sistema Web &amp; Backend (NestJS + Next.js)\&quot;]\n        UC1[\&quot;UC-01: Registrarse e Iniciar Sesión\&quot;]\n        UC2[\&quot;UC-02: Gestionar Mascotas&lt;br/&gt;(Alta, Edición, Baja, Listado)\&quot;]\n        UC3[\&quot;UC-03: Vincular y Desvincular&lt;br/&gt;Dispositivo a Mascota\&quot;]\n        UC4[\&quot;UC-04: Visualizar Mapa y&lt;br/&gt;Estado en Vivo del Dispositivo\&quot;]\n        UC5[\&quot;UC-05: Compartir Mascota,&lt;br/&gt;Asignar Rol y Vigencia\&quot;]\n        UC6[\&quot;UC-06: Gestionar / Revocar&lt;br/&gt;Accesos Compartidos\&quot;]\n        UC7[\&quot;UC-07: Consultar Mascotas&lt;br/&gt;Compartidas Según Rol\&quot;]\n        UC8[\&quot;UC-08: Emitir Token de&lt;br/&gt;Embebido Autorizado\&quot;]\n        UC9[\&quot;UC-09: Enviar Comando al&lt;br/&gt;Collar (ej. sonar / intervalo)\&quot;]\n        UC10[\&quot;UC-10: Obtener Posición y&lt;br/&gt;Transmitir Telemetría LoRa\&quot;]\n        UC11[\&quot;UC-11: Recepcionar Trama,&lt;br/&gt;Sincronizar y Publicar en Nube\&quot;]\n    end\n\n    Owner --&gt; UC1\n    Owner --&gt; UC2\n    Owner --&gt; UC3\n    Owner --&gt; UC4\n    Owner --&gt; UC5\n    Owner --&gt; UC6\n    Owner --&gt; UC7\n    Owner --&gt; UC8\n    Owner --&gt; UC9\n\n    Guest --&gt; UC1\n    Guest --&gt; UC7\n    Guest --&gt; UC4\n    Guest --&gt; UC8\n    Guest -. \&quot;Si el rol lo habilita\&quot; .-&gt; UC9\n\n    UC4 -. \&quot;&lt;&lt;include&gt;&gt;\&quot; .-&gt; UC8\n    UC5 -. \&quot;&lt;&lt;include&gt;&gt;\&quot; .-&gt; UC1\n    UC7 -. \&quot;&lt;&lt;extend&gt;&gt;\&quot; .-&gt; UC4\n\n    Collar --&gt; UC10\n    UC10 --&gt; Unit\n    Unit --&gt; UC11\n    UC11 --&gt; MobileApp\n    MobileApp --&gt; Cloud\n    UC8 --&gt; Cloud\n    UC9 --&gt; Cloud\n    Cloud --&gt; MobileApp\n    MobileApp --&gt; Unit\n    Unit --&gt; Collar&quot;,&#xa;  &quot;config&quot;: null&#xa;}" id="hBc_5QtrNKG_mcranlA_-0">
          <mxCell connectable="0" parent="Xt_ieswCtoyu1SVGQOss-1" style="group;transparentBounds=1;editIcon=1;lockedGroup=0;groupPadding=10;" vertex="1">
            <mxGeometry as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="Actores" mermaidId="n:Actores_Humanos" mermaidBaseStyle="html=1;whiteSpace=wrap;strokeWidth=1;verticalAlign=top;fillColor=light-dark(#ffffde,#1f2020);strokeColor=light-dark(#aaaa33,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="Actores" id="Xt_ieswCtoyu1SVGQOss-2">
          <mxCell parent="hBc_5QtrNKG_mcranlA_-0" style="html=1;whiteSpace=wrap;strokeWidth=1;verticalAlign=top;fillColor=light-dark(#ffffde,#1f2020);strokeColor=light-dark(#aaaa33,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="278" width="259" x="10" y="187" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="Dueño de Mascota" mermaidId="n:Owner" mermaidBaseStyle="html=1;rounded=1;whiteSpace=wrap;arcSize=50;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="Dueño de Mascota" id="Xt_ieswCtoyu1SVGQOss-3">
          <mxCell parent="Xt_ieswCtoyu1SVGQOss-2" style="html=1;rounded=1;whiteSpace=wrap;arcSize=50;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="39" width="153" x="53" y="214" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="Usuario Invitado&#xa;(Familiar / Paseador)" mermaidId="n:Guest" mermaidBaseStyle="html=1;rounded=1;whiteSpace=wrap;arcSize=50;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="Usuario Invitado&#xa;(Familiar / Paseador)" id="Xt_ieswCtoyu1SVGQOss-4">
          <mxCell parent="Xt_ieswCtoyu1SVGQOss-2" style="html=1;rounded=1;whiteSpace=wrap;arcSize=50;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="63" width="189" x="35" y="45" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="Sistemas y Dispositivos" mermaidId="n:Sistemas_Externos" mermaidBaseStyle="html=1;whiteSpace=wrap;strokeWidth=1;verticalAlign=top;fillColor=light-dark(#ffffde,#1f2020);strokeColor=light-dark(#aaaa33,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="Sistemas y Dispositivos" id="Xt_ieswCtoyu1SVGQOss-5">
          <mxCell parent="hBc_5QtrNKG_mcranlA_-0" style="html=1;whiteSpace=wrap;strokeWidth=1;verticalAlign=top;fillColor=light-dark(#ffffde,#1f2020);strokeColor=light-dark(#aaaa33,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="217" width="973" x="1579" y="936" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="Collar&#xa;(Arduino Nano)" mermaidId="n:Collar" mermaidBaseStyle="html=1;rounded=1;whiteSpace=wrap;arcSize=50;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="Collar&#xa;(Arduino Nano)" id="Xt_ieswCtoyu1SVGQOss-6">
          <mxCell parent="Xt_ieswCtoyu1SVGQOss-5" style="html=1;rounded=1;whiteSpace=wrap;arcSize=50;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="63" width="145" x="793" y="129" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="Unidad de Usuario&#xa;(ESP32)" mermaidId="n:Unit" mermaidBaseStyle="html=1;rounded=1;whiteSpace=wrap;arcSize=50;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="Unidad de Usuario&#xa;(ESP32)" id="Xt_ieswCtoyu1SVGQOss-7">
          <mxCell parent="Xt_ieswCtoyu1SVGQOss-5" style="html=1;rounded=1;whiteSpace=wrap;arcSize=50;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="63" width="168" x="508" y="96" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="App Móvil&#xa;Ovenbird Smart" mermaidId="n:MobileApp" mermaidBaseStyle="html=1;rounded=1;whiteSpace=wrap;arcSize=50;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="App Móvil&#xa;Ovenbird Smart" id="Xt_ieswCtoyu1SVGQOss-8">
          <mxCell parent="Xt_ieswCtoyu1SVGQOss-5" style="html=1;rounded=1;whiteSpace=wrap;arcSize=50;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="63" width="148" x="310" y="45" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="Ovenbird IoT Cloud&#xa;(@ovenbird/node &amp; react)" mermaidId="n:Cloud" mermaidBaseStyle="html=1;rounded=1;whiteSpace=wrap;arcSize=50;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="Ovenbird IoT Cloud&#xa;(@ovenbird/node &amp; react)" id="Xt_ieswCtoyu1SVGQOss-9">
          <mxCell parent="Xt_ieswCtoyu1SVGQOss-5" style="html=1;rounded=1;whiteSpace=wrap;arcSize=50;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="63" width="225" x="35" y="45" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:MobileApp-&gt;Cloud#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0;exitY=0.5952380952380952;entryX=1;entryY=0.5952380952380952;curved=1;exitX=1;exitY=1;entryX=1;entryY=1;" mermaidBaseValue="" id="Xt_ieswCtoyu1SVGQOss-42">
          <mxCell edge="1" parent="Xt_ieswCtoyu1SVGQOss-5" source="Xt_ieswCtoyu1SVGQOss-8" style="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=1;exitY=1;entryX=1;entryY=1;" target="Xt_ieswCtoyu1SVGQOss-9">
            <mxGeometry relative="1" as="geometry">
              <mxPoint as="offset" />
              <Array as="points">
                <mxPoint x="1852" y="1013" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:Cloud-&gt;MobileApp#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=1;exitY=0.40476190476190477;entryX=0;entryY=0.40476190476190477;curved=1;exitX=1;exitY=1;entryX=1;entryY=1;" mermaidBaseValue="" id="Xt_ieswCtoyu1SVGQOss-43">
          <mxCell edge="1" parent="Xt_ieswCtoyu1SVGQOss-5" source="Xt_ieswCtoyu1SVGQOss-9" style="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=1;exitY=1;entryX=1;entryY=1;" target="Xt_ieswCtoyu1SVGQOss-8">
            <mxGeometry relative="1" as="geometry">
              <mxPoint as="offset" />
              <Array as="points">
                <mxPoint x="1852" y="989" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:MobileApp-&gt;Unit#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0.91;exitY=1;entryX=0;entryY=0.49;" mermaidBaseValue="" id="Xt_ieswCtoyu1SVGQOss-44">
          <mxCell edge="1" parent="Xt_ieswCtoyu1SVGQOss-5" source="Xt_ieswCtoyu1SVGQOss-8" style="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0.91;exitY=1;entryX=0;entryY=0.49;" target="Xt_ieswCtoyu1SVGQOss-7">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="483" y="127" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:Unit-&gt;Collar#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=1;exitY=0.9;entryX=0;entryY=0.49;" mermaidBaseValue="" id="Xt_ieswCtoyu1SVGQOss-45">
          <mxCell edge="1" parent="Xt_ieswCtoyu1SVGQOss-5" source="Xt_ieswCtoyu1SVGQOss-7" style="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=1;exitY=0.9;entryX=0;entryY=0.49;" target="Xt_ieswCtoyu1SVGQOss-6">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="701" y="160" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="Sistema Web &amp; Backend (NestJS + Next.js)" mermaidId="n:Sistema_Web_Backend" mermaidBaseStyle="html=1;whiteSpace=wrap;strokeWidth=1;verticalAlign=top;fillColor=light-dark(#ffffde,#1f2020);strokeColor=light-dark(#aaaa33,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="Sistema Web &amp; Backend (NestJS + Next.js)" id="Xt_ieswCtoyu1SVGQOss-10">
          <mxCell parent="hBc_5QtrNKG_mcranlA_-0" style="html=1;whiteSpace=wrap;strokeWidth=1;verticalAlign=top;fillColor=light-dark(#ffffde,#1f2020);strokeColor=light-dark(#aaaa33,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="896" width="2516" x="431" y="10" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="UC-01: Registrarse e Iniciar Sesión" mermaidId="n:UC1" mermaidBaseStyle="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="UC-01: Registrarse e Iniciar Sesión" id="Xt_ieswCtoyu1SVGQOss-11">
          <mxCell parent="Xt_ieswCtoyu1SVGQOss-10" style="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="54" width="305" x="442" y="484" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="UC-02: Gestionar Mascotas&#xa;(Alta, Edición, Baja, Listado)" mermaidId="n:UC2" mermaidBaseStyle="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="UC-02: Gestionar Mascotas&#xa;(Alta, Edición, Baja, Listado)" id="Xt_ieswCtoyu1SVGQOss-12">
          <mxCell parent="Xt_ieswCtoyu1SVGQOss-10" style="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="73" width="268" x="36" y="798" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="UC-03: Vincular y Desvincular&#xa;Dispositivo a Mascota" mermaidId="n:UC3" mermaidBaseStyle="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="UC-03: Vincular y Desvincular&#xa;Dispositivo a Mascota" id="Xt_ieswCtoyu1SVGQOss-13">
          <mxCell parent="Xt_ieswCtoyu1SVGQOss-10" style="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="73" width="271" x="35" y="675" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="UC-04: Visualizar Mapa y&#xa;Estado en Vivo del Dispositivo" mermaidId="n:UC4" mermaidBaseStyle="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="UC-04: Visualizar Mapa y&#xa;Estado en Vivo del Dispositivo" id="Xt_ieswCtoyu1SVGQOss-14">
          <mxCell parent="Xt_ieswCtoyu1SVGQOss-10" style="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="73" width="273" x="458" y="226" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="UC-05: Compartir Mascota,&#xa;Asignar Rol y Vigencia" mermaidId="n:UC5" mermaidBaseStyle="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="UC-05: Compartir Mascota,&#xa;Asignar Rol y Vigencia" id="Xt_ieswCtoyu1SVGQOss-15">
          <mxCell parent="Xt_ieswCtoyu1SVGQOss-10" style="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="73" width="254" x="43" y="389" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="UC-06: Gestionar / Revocar&#xa;Accesos Compartidos" mermaidId="n:UC6" mermaidBaseStyle="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="UC-06: Gestionar / Revocar&#xa;Accesos Compartidos" id="Xt_ieswCtoyu1SVGQOss-16">
          <mxCell parent="Xt_ieswCtoyu1SVGQOss-10" style="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="73" width="257" x="42" y="532" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="UC-07: Consultar Mascotas&#xa;Compartidas Según Rol" mermaidId="n:UC7" mermaidBaseStyle="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="UC-07: Consultar Mascotas&#xa;Compartidas Según Rol" id="Xt_ieswCtoyu1SVGQOss-17">
          <mxCell parent="Xt_ieswCtoyu1SVGQOss-10" style="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="73" width="250" x="45" y="168" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="UC-08: Emitir Token de&#xa;Embebido Autorizado" mermaidId="n:UC8" mermaidBaseStyle="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="UC-08: Emitir Token de&#xa;Embebido Autorizado" id="Xt_ieswCtoyu1SVGQOss-18">
          <mxCell parent="Xt_ieswCtoyu1SVGQOss-10" style="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="73" width="225" x="883" y="308" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="UC-09: Enviar Comando al&#xa;Collar (ej. sonar / intervalo)" mermaidId="n:UC9" mermaidBaseStyle="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="UC-09: Enviar Comando al&#xa;Collar (ej. sonar / intervalo)" id="Xt_ieswCtoyu1SVGQOss-19">
          <mxCell parent="Xt_ieswCtoyu1SVGQOss-10" style="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="73" width="265" x="38" y="45" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="UC-10: Obtener Posición y&#xa;Transmitir Telemetría LoRa" mermaidId="n:UC10" mermaidBaseStyle="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="UC-10: Obtener Posición y&#xa;Transmitir Telemetría LoRa" id="Xt_ieswCtoyu1SVGQOss-20">
          <mxCell parent="Xt_ieswCtoyu1SVGQOss-10" style="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="73" width="253" x="2228" y="413" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="UC-11: Recepcionar Trama,&#xa;Sincronizar y Publicar en Nube" mermaidId="n:UC11" mermaidBaseStyle="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="UC-11: Recepcionar Trama,&#xa;Sincronizar y Publicar en Nube" id="Xt_ieswCtoyu1SVGQOss-21">
          <mxCell parent="Xt_ieswCtoyu1SVGQOss-10" style="html=1;whiteSpace=wrap;strokeWidth=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="73" width="279" x="1874" y="413" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="&lt;&lt;include&gt;&gt;" mermaidId="e:UC4-&gt;UC8#0" mermaidBaseStyle="curved=1;dashed=1;dashPattern=2 3;fixDash=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);html=1;fontSize=16;labelBackgroundColor=light-dark(#E8E8E88D,#2a2a2a8D);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);exitX=1;exitY=0.51;entryX=0.14;entryY=0;" mermaidBaseValue="&lt;&lt;include&gt;&gt;" id="Xt_ieswCtoyu1SVGQOss-46">
          <mxCell edge="1" parent="Xt_ieswCtoyu1SVGQOss-10" source="Xt_ieswCtoyu1SVGQOss-14" style="curved=1;dashed=1;dashPattern=2 3;fixDash=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);html=1;fontSize=16;labelBackgroundColor=light-dark(#E8E8E88D,#2a2a2a8D);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);exitX=1;exitY=0.51;entryX=0.14;entryY=0;" target="Xt_ieswCtoyu1SVGQOss-18">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="815" y="263" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="&lt;&lt;include&gt;&gt;" mermaidId="e:UC5-&gt;UC1#0" mermaidBaseStyle="curved=1;dashed=1;dashPattern=2 3;fixDash=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);html=1;fontSize=16;labelBackgroundColor=light-dark(#E8E8E88D,#2a2a2a8D);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);exitX=1;exitY=0.51;entryX=0.27;entryY=0;" mermaidBaseValue="&lt;&lt;include&gt;&gt;" id="Xt_ieswCtoyu1SVGQOss-47">
          <mxCell edge="1" parent="Xt_ieswCtoyu1SVGQOss-10" source="Xt_ieswCtoyu1SVGQOss-15" style="curved=1;dashed=1;dashPattern=2 3;fixDash=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);html=1;fontSize=16;labelBackgroundColor=light-dark(#E8E8E88D,#2a2a2a8D);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);exitX=1;exitY=0.51;entryX=0.27;entryY=0;" target="Xt_ieswCtoyu1SVGQOss-11">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="374" y="426" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="&lt;&lt;extend&gt;&gt;" mermaidId="e:UC7-&gt;UC4#0" mermaidBaseStyle="curved=1;dashed=1;dashPattern=2 3;fixDash=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);html=1;fontSize=16;labelBackgroundColor=light-dark(#E8E8E88D,#2a2a2a8D);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);exitX=1;exitY=0.51;entryX=0;entryY=0.01;" mermaidBaseValue="&lt;&lt;extend&gt;&gt;" id="Xt_ieswCtoyu1SVGQOss-48">
          <mxCell edge="1" parent="Xt_ieswCtoyu1SVGQOss-10" source="Xt_ieswCtoyu1SVGQOss-17" style="curved=1;dashed=1;dashPattern=2 3;fixDash=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);html=1;fontSize=16;labelBackgroundColor=light-dark(#E8E8E88D,#2a2a2a8D);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);exitX=1;exitY=0.51;entryX=0;entryY=0.01;" target="Xt_ieswCtoyu1SVGQOss-14">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="374" y="205" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:Owner-&gt;UC1#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0.57;exitY=1;entryX=0.35;entryY=1;" mermaidBaseValue="" id="Xt_ieswCtoyu1SVGQOss-22">
          <mxCell edge="1" parent="hBc_5QtrNKG_mcranlA_-0" source="Xt_ieswCtoyu1SVGQOss-3" style="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0.57;exitY=1;entryX=0.35;entryY=1;" target="Xt_ieswCtoyu1SVGQOss-11">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="259" y="650" />
                <mxPoint x="350" y="650" />
                <mxPoint x="441" y="650" />
                <mxPoint x="601" y="650" />
                <mxPoint x="805" y="650" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:Owner-&gt;UC2#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0.54;exitY=1;entryX=0;entryY=0.51;" mermaidBaseValue="" id="Xt_ieswCtoyu1SVGQOss-23">
          <mxCell edge="1" parent="hBc_5QtrNKG_mcranlA_-0" source="Xt_ieswCtoyu1SVGQOss-3" style="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0.54;exitY=1;entryX=0;entryY=0.51;" target="Xt_ieswCtoyu1SVGQOss-12">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="259" y="845" />
                <mxPoint x="350" y="845" />
                <mxPoint x="441" y="845" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:Owner-&gt;UC3#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0.55;exitY=1;entryX=0;entryY=0.51;" mermaidBaseValue="" id="Xt_ieswCtoyu1SVGQOss-24">
          <mxCell edge="1" parent="hBc_5QtrNKG_mcranlA_-0" source="Xt_ieswCtoyu1SVGQOss-3" style="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0.55;exitY=1;entryX=0;entryY=0.51;" target="Xt_ieswCtoyu1SVGQOss-13">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="259" y="722" />
                <mxPoint x="350" y="722" />
                <mxPoint x="441" y="722" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:Owner-&gt;UC4#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0.63;exitY=0;entryX=0;entryY=0.78;" mermaidBaseValue="" id="Xt_ieswCtoyu1SVGQOss-25">
          <mxCell edge="1" parent="hBc_5QtrNKG_mcranlA_-0" source="Xt_ieswCtoyu1SVGQOss-3" style="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0.63;exitY=0;entryX=0;entryY=0.78;" target="Xt_ieswCtoyu1SVGQOss-14">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="259" y="306" />
                <mxPoint x="350" y="306" />
                <mxPoint x="441" y="306" />
                <mxPoint x="601" y="306" />
                <mxPoint x="805" y="306" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:Owner-&gt;UC5#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=1;exitY=0.74;entryX=0;entryY=0.51;" mermaidBaseValue="" id="Xt_ieswCtoyu1SVGQOss-26">
          <mxCell edge="1" parent="hBc_5QtrNKG_mcranlA_-0" source="Xt_ieswCtoyu1SVGQOss-3" style="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=1;exitY=0.74;entryX=0;entryY=0.51;" target="Xt_ieswCtoyu1SVGQOss-15">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="259" y="436" />
                <mxPoint x="350" y="436" />
                <mxPoint x="441" y="436" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:Owner-&gt;UC6#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0.59;exitY=1;entryX=0;entryY=0.51;" mermaidBaseValue="" id="Xt_ieswCtoyu1SVGQOss-27">
          <mxCell edge="1" parent="hBc_5QtrNKG_mcranlA_-0" source="Xt_ieswCtoyu1SVGQOss-3" style="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0.59;exitY=1;entryX=0;entryY=0.51;" target="Xt_ieswCtoyu1SVGQOss-16">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="259" y="579" />
                <mxPoint x="350" y="579" />
                <mxPoint x="441" y="579" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:Owner-&gt;UC7#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0.58;exitY=0;entryX=0;entryY=0.78;" mermaidBaseValue="" id="Xt_ieswCtoyu1SVGQOss-28">
          <mxCell edge="1" parent="hBc_5QtrNKG_mcranlA_-0" source="Xt_ieswCtoyu1SVGQOss-3" style="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0.58;exitY=0;entryX=0;entryY=0.78;" target="Xt_ieswCtoyu1SVGQOss-17">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="259" y="240" />
                <mxPoint x="350" y="240" />
                <mxPoint x="441" y="240" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:Owner-&gt;UC8#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0.77;exitY=0;entryX=0;entryY=0.59;" mermaidBaseValue="" id="Xt_ieswCtoyu1SVGQOss-29">
          <mxCell edge="1" parent="hBc_5QtrNKG_mcranlA_-0" source="Xt_ieswCtoyu1SVGQOss-3" style="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0.77;exitY=0;entryX=0;entryY=0.59;" target="Xt_ieswCtoyu1SVGQOss-18">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="259" y="364" />
                <mxPoint x="350" y="364" />
                <mxPoint x="441" y="364" />
                <mxPoint x="601" y="364" />
                <mxPoint x="805" y="364" />
                <mxPoint x="1025" y="364" />
                <mxPoint x="1246" y="364" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:Owner-&gt;UC9#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0.56;exitY=0;entryX=0.07;entryY=1;" mermaidBaseValue="" id="Xt_ieswCtoyu1SVGQOss-30">
          <mxCell edge="1" parent="hBc_5QtrNKG_mcranlA_-0" source="Xt_ieswCtoyu1SVGQOss-3" style="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0.56;exitY=0;entryX=0.07;entryY=1;" target="Xt_ieswCtoyu1SVGQOss-19">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="259" y="143" />
                <mxPoint x="350" y="143" />
                <mxPoint x="441" y="143" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:Guest-&gt;UC1#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0.58;exitY=0.98;entryX=0;entryY=0.31;" mermaidBaseValue="" id="Xt_ieswCtoyu1SVGQOss-31">
          <mxCell edge="1" parent="hBc_5QtrNKG_mcranlA_-0" source="Xt_ieswCtoyu1SVGQOss-4" style="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0.58;exitY=0.98;entryX=0;entryY=0.31;" target="Xt_ieswCtoyu1SVGQOss-11">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="259" y="507" />
                <mxPoint x="350" y="507" />
                <mxPoint x="441" y="507" />
                <mxPoint x="601" y="507" />
                <mxPoint x="805" y="507" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:Guest-&gt;UC7#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0.7;exitY=0;entryX=0.05;entryY=0;" mermaidBaseValue="" id="Xt_ieswCtoyu1SVGQOss-32">
          <mxCell edge="1" parent="hBc_5QtrNKG_mcranlA_-0" source="Xt_ieswCtoyu1SVGQOss-4" style="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0.7;exitY=0;entryX=0.05;entryY=0;" target="Xt_ieswCtoyu1SVGQOss-17">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="259" y="163" />
                <mxPoint x="350" y="163" />
                <mxPoint x="441" y="163" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:Guest-&gt;UC4#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=1;exitY=0.78;entryX=0;entryY=0.62;" mermaidBaseValue="" id="Xt_ieswCtoyu1SVGQOss-33">
          <mxCell edge="1" parent="hBc_5QtrNKG_mcranlA_-0" source="Xt_ieswCtoyu1SVGQOss-4" style="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=1;exitY=0.78;entryX=0;entryY=0.62;" target="Xt_ieswCtoyu1SVGQOss-14">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="259" y="286" />
                <mxPoint x="350" y="286" />
                <mxPoint x="441" y="286" />
                <mxPoint x="601" y="286" />
                <mxPoint x="805" y="286" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:Guest-&gt;UC8#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0.74;exitY=0.98;entryX=0;entryY=0.41;" mermaidBaseValue="" id="Xt_ieswCtoyu1SVGQOss-34">
          <mxCell edge="1" parent="hBc_5QtrNKG_mcranlA_-0" source="Xt_ieswCtoyu1SVGQOss-4" style="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0.74;exitY=0.98;entryX=0;entryY=0.41;" target="Xt_ieswCtoyu1SVGQOss-18">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="259" y="344" />
                <mxPoint x="350" y="344" />
                <mxPoint x="441" y="344" />
                <mxPoint x="601" y="344" />
                <mxPoint x="805" y="344" />
                <mxPoint x="1025" y="344" />
                <mxPoint x="1246" y="344" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="Si el rol lo habilita" mermaidId="e:Guest-&gt;UC9#0" mermaidBaseStyle="curved=1;dashed=1;dashPattern=2 3;fixDash=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);html=1;fontSize=16;labelBackgroundColor=light-dark(#E8E8E88D,#2a2a2a8D);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);exitX=0.61;exitY=0;entryX=0;entryY=0.33;" mermaidBaseValue="Si el rol lo habilita" id="Xt_ieswCtoyu1SVGQOss-35">
          <mxCell edge="1" parent="hBc_5QtrNKG_mcranlA_-0" source="Xt_ieswCtoyu1SVGQOss-4" style="curved=1;dashed=1;dashPattern=2 3;fixDash=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);html=1;fontSize=16;labelBackgroundColor=light-dark(#E8E8E88D,#2a2a2a8D);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);exitX=0.61;exitY=0;entryX=0;entryY=0.33;" target="Xt_ieswCtoyu1SVGQOss-19">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="259" y="77" />
                <mxPoint x="350" y="77" />
                <mxPoint x="441" y="77" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:Collar-&gt;UC10#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=1;exitY=0.49;entryX=0;entryY=0.79;" mermaidBaseValue="" id="Xt_ieswCtoyu1SVGQOss-36">
          <mxCell edge="1" parent="hBc_5QtrNKG_mcranlA_-0" source="Xt_ieswCtoyu1SVGQOss-6" style="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=1;exitY=0.49;entryX=0;entryY=0.79;" target="Xt_ieswCtoyu1SVGQOss-20">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="2609" y="1096" />
                <mxPoint x="2634" y="485" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:UC10-&gt;Unit#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0;exitY=0.19;entryX=1;entryY=0.1;" mermaidBaseValue="" id="Xt_ieswCtoyu1SVGQOss-37">
          <mxCell edge="1" parent="hBc_5QtrNKG_mcranlA_-0" source="Xt_ieswCtoyu1SVGQOss-20" style="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0;exitY=0.19;entryX=1;entryY=0.1;" target="Xt_ieswCtoyu1SVGQOss-7">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="2634" y="433" />
                <mxPoint x="2609" y="1030" />
                <mxPoint x="2444" y="1030" />
                <mxPoint x="2280" y="1030" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:Unit-&gt;UC11#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0.88;exitY=0;entryX=0.46;entryY=1;" mermaidBaseValue="" id="Xt_ieswCtoyu1SVGQOss-38">
          <mxCell edge="1" parent="hBc_5QtrNKG_mcranlA_-0" source="Xt_ieswCtoyu1SVGQOss-7" style="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0.88;exitY=0;entryX=0.46;entryY=1;" target="Xt_ieswCtoyu1SVGQOss-21">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="2280" y="1010" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:UC11-&gt;MobileApp#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0.46;exitY=1;entryX=1;entryY=0.08;" mermaidBaseValue="" id="Xt_ieswCtoyu1SVGQOss-39">
          <mxCell edge="1" parent="hBc_5QtrNKG_mcranlA_-0" source="Xt_ieswCtoyu1SVGQOss-21" style="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=0.46;exitY=1;entryX=1;entryY=0.08;" target="Xt_ieswCtoyu1SVGQOss-8">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="2280" y="977" />
                <mxPoint x="2171" y="977" />
                <mxPoint x="2062" y="977" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:UC8-&gt;Cloud#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=1;exitY=0.49;entryX=0.47;entryY=0;" mermaidBaseValue="" id="Xt_ieswCtoyu1SVGQOss-40">
          <mxCell edge="1" parent="hBc_5QtrNKG_mcranlA_-0" source="Xt_ieswCtoyu1SVGQOss-18" style="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=1;exitY=0.49;entryX=0.47;entryY=0;" target="Xt_ieswCtoyu1SVGQOss-9">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="1564" y="354" />
                <mxPoint x="1589" y="354" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:UC9-&gt;Cloud#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=1;exitY=0.51;entryX=0.48;entryY=0;" mermaidBaseValue="" id="Xt_ieswCtoyu1SVGQOss-41">
          <mxCell edge="1" parent="hBc_5QtrNKG_mcranlA_-0" source="Xt_ieswCtoyu1SVGQOss-19" style="curved=1;startArrow=none;endArrow=block;endSize=7;strokeColor=light-dark(#333333,#cccccc);exitX=1;exitY=0.51;entryX=0.48;entryY=0;" target="Xt_ieswCtoyu1SVGQOss-9">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="805" y="92" />
                <mxPoint x="1025" y="92" />
                <mxPoint x="1246" y="92" />
                <mxPoint x="1426" y="92" />
                <mxPoint x="1564" y="92" />
                <mxPoint x="1589" y="92" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
      </root>
    </mxGraphModel>
  </diagram>
</mxfile>

```

## 4. Trazabilidad con la consigna y la variante del Grupo 6
* **Requisitos base:** Cubre autenticación (`UC-01`), CRUD paginado de mascotas (`UC-02`), emparejamiento/vinculación y desvinculación (`UC-03`), mapa y estado en vivo mediante `@ovenbird/react` y token de embebido sin exponer `clientSecret` (`UC-04`, `UC-08`), y telemetría/comandos del collar (`UC-09`, `UC-10`, `UC-11`).
* **Variante Grupo 6 (Compartir mascota y roles):** Se materializa en `UC-05`, `UC-06` y `UC-07`, asegurando que los permisos por rol y la expiración temporal se evalúen en el backend y limiten tanto el acceso a datos como la emisión de tokens de embebido o comandos.