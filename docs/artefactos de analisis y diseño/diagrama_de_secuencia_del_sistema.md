# Diagrama de Secuencia del Sistema — Flujos Clave (Grupo 6)

## 1. Propósito
Mostrar las interacciones externas en caja negra entre los actores/sistemas participantes (**Dueño / Invitado**, **Frontend Next.js**, **Backend NestJS**, **Ovenbird IoT Cloud**, **App Móvil Ovenbird Smart**, **Unidad ESP32** y **Collar Arduino Nano**) para los flujos principales y los de la variante **Compartir mascota y roles**.

## 2. Secuencia 1: Compartir Mascota con Rol y Vigencia + Consulta de Invitado

```drawio
<mxfile>
  <diagram id="kQ-qiWp5HCqS_MF5HVAC" name="Página-1">
    <mxGraphModel dx="2" dy="1" grid="0" gridSize="10" guides="1" tooltips="0" connect="0" arrows="0" fold="0" page="0" pageScale="1" pageWidth="827" pageHeight="1169" math="0" shadow="0">
      <root>
        <mxCell id="9IQuVPM8JbpRJqIAN_n--0" />
        <mxCell id="9IQuVPM8JbpRJqIAN_n--1" parent="9IQuVPM8JbpRJqIAN_n--0" />
        <UserObject label="" mermaidData="{&#xa;  &quot;data&quot;: &quot;sequenceDiagram\n    autonumber\n    actor Owner as Dueño de Mascota\n    actor Guest as Usuario Invitado\n    participant FE as Frontend (Next.js)\n    participant BE as Backend (NestJS)\n    participant Cloud as Ovenbird IoT Cloud\n\n    Owner-&gt;&gt;FE: Comparte mascota X con Invitado (rol VIEWER/EDITOR, expiraEn)\n    FE-&gt;&gt;BE: POST /pets/:petId/shares (auth, { targetUserId, role, expiresAt })\n    BE-&gt;&gt;BE: Valida DTO, propiedad de mascota y vigencia\n    BE--&gt;&gt;FE: 201 Created (AccesoCompartido)\n    FE--&gt;&gt;Owner: Muestra acceso compartido activo\n\n    Guest-&gt;&gt;FE: Ingresa y solicita mascotas compartidas\n    FE-&gt;&gt;BE: GET /pets/shared (auth)\n    BE-&gt;&gt;BE: Filtra accesos activos y no expirados para Guest\n    BE--&gt;&gt;FE: 200 OK (Mascotas compartidas + rol vigente)\n    FE--&gt;&gt;Guest: Muestra mascota X según permisos del rol\n\n    Guest-&gt;&gt;FE: Abre vista de mapa y estado en vivo de mascota X\n    FE-&gt;&gt;BE: POST /embed-token (auth, { petId })\n    BE-&gt;&gt;BE: Verifica rol VIEWER/EDITOR y vigencia de acceso\n    BE-&gt;&gt;Cloud: ob.embed.createToken(dispositivosAutorizados)\n    Cloud--&gt;&gt;BE: EmbedToken (corta duración)\n    BE--&gt;&gt;FE: 200 OK ({ token, expiresAt })\n    FE-&gt;&gt;Cloud: Renderiza DeviceMap y useDeviceStatus (@ovenbird/react)\n    Cloud--&gt;&gt;FE: Ubicación y estado en vivo&quot;,&#xa;  &quot;config&quot;: null&#xa;}" id="wTDkAryQ2UixTzWwTC2v-0">
          <mxCell connectable="0" parent="9IQuVPM8JbpRJqIAN_n--1" style="group;transparentBounds=1;editIcon=1;lockedGroup=0;groupPadding=10;" vertex="1">
            <mxGeometry as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="Dueño de Mascota" mermaidId="n:Owner" mermaidBaseStyle="html=1;shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;container=1;dropTarget=0;collapsible=0;recursiveResize=0;outlineConnect=0;portConstraint=eastwest;newEdgeStyle={&quot;edgeStyle&quot;:&quot;sequenceEdgeStyle&quot;,&quot;libavoidRouting&quot;:0,&quot;curved&quot;:0,&quot;rounded&quot;:0};lifelineDashed=0;strokeWidth=2;rounded=1;absoluteArcSize=1;arcSize=6;lifelineColor=light-dark(#9370DB,#cccccc);participant=seqActorStick;verticalAlign=bottom;align=center;spacingBottom=4;size=90;lifelineMirror=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="Dueño de Mascota" id="9IQuVPM8JbpRJqIAN_n--2">
          <mxCell parent="wTDkAryQ2UixTzWwTC2v-0" style="html=1;shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;container=1;dropTarget=0;collapsible=0;recursiveResize=0;outlineConnect=0;portConstraint=eastwest;newEdgeStyle={&quot;edgeStyle&quot;:&quot;sequenceEdgeStyle&quot;,&quot;libavoidRouting&quot;:0,&quot;curved&quot;:0,&quot;rounded&quot;:0};lifelineDashed=0;strokeWidth=2;rounded=1;absoluteArcSize=1;arcSize=6;lifelineColor=light-dark(#9370DB,#cccccc);participant=seqActorStick;verticalAlign=bottom;align=center;spacingBottom=4;size=90;lifelineMirror=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="1093" width="150" x="10" y="10" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="Usuario Invitado" mermaidId="n:Guest" mermaidBaseStyle="html=1;shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;container=1;dropTarget=0;collapsible=0;recursiveResize=0;outlineConnect=0;portConstraint=eastwest;newEdgeStyle={&quot;edgeStyle&quot;:&quot;sequenceEdgeStyle&quot;,&quot;libavoidRouting&quot;:0,&quot;curved&quot;:0,&quot;rounded&quot;:0};lifelineDashed=0;strokeWidth=2;rounded=1;absoluteArcSize=1;arcSize=6;lifelineColor=light-dark(#9370DB,#cccccc);participant=seqActorStick;verticalAlign=bottom;align=center;spacingBottom=4;size=90;lifelineMirror=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="Usuario Invitado" id="9IQuVPM8JbpRJqIAN_n--3">
          <mxCell parent="wTDkAryQ2UixTzWwTC2v-0" style="html=1;shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;container=1;dropTarget=0;collapsible=0;recursiveResize=0;outlineConnect=0;portConstraint=eastwest;newEdgeStyle={&quot;edgeStyle&quot;:&quot;sequenceEdgeStyle&quot;,&quot;libavoidRouting&quot;:0,&quot;curved&quot;:0,&quot;rounded&quot;:0};lifelineDashed=0;strokeWidth=2;rounded=1;absoluteArcSize=1;arcSize=6;lifelineColor=light-dark(#9370DB,#cccccc);participant=seqActorStick;verticalAlign=bottom;align=center;spacingBottom=4;size=90;lifelineMirror=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="1093" width="150" x="269" y="10" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="Frontend (Next.js)" mermaidId="n:FE" mermaidBaseStyle="html=1;shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;container=1;dropTarget=0;collapsible=0;recursiveResize=0;outlineConnect=0;portConstraint=eastwest;newEdgeStyle={&quot;edgeStyle&quot;:&quot;sequenceEdgeStyle&quot;,&quot;libavoidRouting&quot;:0,&quot;curved&quot;:0,&quot;rounded&quot;:0};lifelineDashed=0;strokeWidth=2;rounded=1;absoluteArcSize=1;arcSize=6;lifelineColor=light-dark(#9370DB,#cccccc);size=65;lifelineMirror=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="Frontend (Next.js)" id="9IQuVPM8JbpRJqIAN_n--4">
          <mxCell parent="wTDkAryQ2UixTzWwTC2v-0" style="html=1;shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;container=1;dropTarget=0;collapsible=0;recursiveResize=0;outlineConnect=0;portConstraint=eastwest;newEdgeStyle={&quot;edgeStyle&quot;:&quot;sequenceEdgeStyle&quot;,&quot;libavoidRouting&quot;:0,&quot;curved&quot;:0,&quot;rounded&quot;:0};lifelineDashed=0;strokeWidth=2;rounded=1;absoluteArcSize=1;arcSize=6;lifelineColor=light-dark(#9370DB,#cccccc);size=65;lifelineMirror=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="1068" width="150" x="678" y="10" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="Backend (NestJS)" mermaidId="n:BE" mermaidBaseStyle="html=1;shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;container=1;dropTarget=0;collapsible=0;recursiveResize=0;outlineConnect=0;portConstraint=eastwest;newEdgeStyle={&quot;edgeStyle&quot;:&quot;sequenceEdgeStyle&quot;,&quot;libavoidRouting&quot;:0,&quot;curved&quot;:0,&quot;rounded&quot;:0};lifelineDashed=0;strokeWidth=2;rounded=1;absoluteArcSize=1;arcSize=6;lifelineColor=light-dark(#9370DB,#cccccc);size=65;lifelineMirror=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="Backend (NestJS)" id="9IQuVPM8JbpRJqIAN_n--5">
          <mxCell parent="wTDkAryQ2UixTzWwTC2v-0" style="html=1;shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;container=1;dropTarget=0;collapsible=0;recursiveResize=0;outlineConnect=0;portConstraint=eastwest;newEdgeStyle={&quot;edgeStyle&quot;:&quot;sequenceEdgeStyle&quot;,&quot;libavoidRouting&quot;:0,&quot;curved&quot;:0,&quot;rounded&quot;:0};lifelineDashed=0;strokeWidth=2;rounded=1;absoluteArcSize=1;arcSize=6;lifelineColor=light-dark(#9370DB,#cccccc);size=65;lifelineMirror=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="1068" width="150" x="1200" y="10" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="Ovenbird IoT Cloud" mermaidId="n:Cloud" mermaidBaseStyle="html=1;shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;container=1;dropTarget=0;collapsible=0;recursiveResize=0;outlineConnect=0;portConstraint=eastwest;newEdgeStyle={&quot;edgeStyle&quot;:&quot;sequenceEdgeStyle&quot;,&quot;libavoidRouting&quot;:0,&quot;curved&quot;:0,&quot;rounded&quot;:0};lifelineDashed=0;strokeWidth=2;rounded=1;absoluteArcSize=1;arcSize=6;lifelineColor=light-dark(#9370DB,#cccccc);size=65;lifelineMirror=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="Ovenbird IoT Cloud" id="9IQuVPM8JbpRJqIAN_n--6">
          <mxCell parent="wTDkAryQ2UixTzWwTC2v-0" style="html=1;shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;container=1;dropTarget=0;collapsible=0;recursiveResize=0;outlineConnect=0;portConstraint=eastwest;newEdgeStyle={&quot;edgeStyle&quot;:&quot;sequenceEdgeStyle&quot;,&quot;libavoidRouting&quot;:0,&quot;curved&quot;:0,&quot;rounded&quot;:0};lifelineDashed=0;strokeWidth=2;rounded=1;absoluteArcSize=1;arcSize=6;lifelineColor=light-dark(#9370DB,#cccccc);size=65;lifelineMirror=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="1068" width="150" x="1593" y="10" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="Comparte mascota X con Invitado (rol VIEWER/EDITOR, expiraEn)" mermaidId="e:Owner-&gt;FE#0" mermaidBaseStyle="endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="Comparte mascota X con Invitado (rol VIEWER/EDITOR, expiraEn)" id="9IQuVPM8JbpRJqIAN_n--7">
          <mxCell edge="1" parent="wTDkAryQ2UixTzWwTC2v-0" source="9IQuVPM8JbpRJqIAN_n--2" style="endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="9IQuVPM8JbpRJqIAN_n--4">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="419" y="121" />
              </Array>
              <mxPoint x="85" y="121" as="sourcePoint" />
              <mxPoint x="753" y="121" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="9IQuVPM8JbpRJqIAN_n--8" parent="wTDkAryQ2UixTzWwTC2v-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="1" vertex="1">
          <mxGeometry height="20" width="20" x="75" y="111" as="geometry" />
        </mxCell>
        <UserObject label="POST /pets/:petId/shares (auth, { targetUserId, role, expiresAt })" mermaidId="e:FE-&gt;BE#0" mermaidBaseStyle="endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="POST /pets/:petId/shares (auth, { targetUserId, role, expiresAt })" id="9IQuVPM8JbpRJqIAN_n--9">
          <mxCell edge="1" parent="wTDkAryQ2UixTzWwTC2v-0" source="9IQuVPM8JbpRJqIAN_n--4" style="endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="9IQuVPM8JbpRJqIAN_n--5">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="1014" y="167" />
              </Array>
              <mxPoint x="753" y="167" as="sourcePoint" />
              <mxPoint x="1275" y="167" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="9IQuVPM8JbpRJqIAN_n--10" parent="wTDkAryQ2UixTzWwTC2v-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="2" vertex="1">
          <mxGeometry height="20" width="20" x="743" y="157" as="geometry" />
        </mxCell>
        <UserObject label="" mermaidId="e:BE-&gt;BE#0" mermaidBaseStyle="edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=1;endArrow=block;endSize=9;verticalAlign=bottom;align=center;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="" id="9IQuVPM8JbpRJqIAN_n--11">
          <mxCell edge="1" parent="wTDkAryQ2UixTzWwTC2v-0" source="9IQuVPM8JbpRJqIAN_n--5" style="edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=1;endArrow=block;endSize=9;verticalAlign=bottom;align=center;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="9IQuVPM8JbpRJqIAN_n--5">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="1310" y="213" />
                <mxPoint x="1314" y="225" />
                <mxPoint x="1310" y="237" />
              </Array>
              <mxPoint x="1275" y="213" as="sourcePoint" />
              <mxPoint x="1275" y="237" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="9IQuVPM8JbpRJqIAN_n--12" parent="wTDkAryQ2UixTzWwTC2v-0" style="text;html=1;strokeColor=none;fillColor=none;align=center;verticalAlign=middle;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;fontColor=light-dark(#333333,#cccccc);" value="Valida DTO, propiedad de mascota y vigencia" vertex="1">
          <mxGeometry height="18" width="200" x="1175" y="187" as="geometry" />
        </mxCell>
        <mxCell id="9IQuVPM8JbpRJqIAN_n--13" parent="wTDkAryQ2UixTzWwTC2v-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="3" vertex="1">
          <mxGeometry height="20" width="20" x="1265" y="203" as="geometry" />
        </mxCell>
        <UserObject label="201 Created (AccesoCompartido)" mermaidId="e:BE-&gt;FE#0" mermaidBaseStyle="dashed=1;fixDash=1;dashPattern=3 3;endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="201 Created (AccesoCompartido)" id="9IQuVPM8JbpRJqIAN_n--14">
          <mxCell edge="1" parent="wTDkAryQ2UixTzWwTC2v-0" source="9IQuVPM8JbpRJqIAN_n--5" style="dashed=1;fixDash=1;dashPattern=3 3;endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="9IQuVPM8JbpRJqIAN_n--4">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="1014" y="289" />
              </Array>
              <mxPoint x="1275" y="289" as="sourcePoint" />
              <mxPoint x="753" y="289" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="9IQuVPM8JbpRJqIAN_n--15" parent="wTDkAryQ2UixTzWwTC2v-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="4" vertex="1">
          <mxGeometry height="20" width="20" x="1265" y="279" as="geometry" />
        </mxCell>
        <UserObject label="Muestra acceso compartido activo" mermaidId="e:FE-&gt;Owner#0" mermaidBaseStyle="dashed=1;fixDash=1;dashPattern=3 3;endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="Muestra acceso compartido activo" id="9IQuVPM8JbpRJqIAN_n--16">
          <mxCell edge="1" parent="wTDkAryQ2UixTzWwTC2v-0" source="9IQuVPM8JbpRJqIAN_n--4" style="dashed=1;fixDash=1;dashPattern=3 3;endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="9IQuVPM8JbpRJqIAN_n--2">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="419" y="335" />
              </Array>
              <mxPoint x="753" y="335" as="sourcePoint" />
              <mxPoint x="85" y="335" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="9IQuVPM8JbpRJqIAN_n--17" parent="wTDkAryQ2UixTzWwTC2v-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="5" vertex="1">
          <mxGeometry height="20" width="20" x="743" y="325" as="geometry" />
        </mxCell>
        <UserObject label="Ingresa y solicita mascotas compartidas" mermaidId="e:Guest-&gt;FE#0" mermaidBaseStyle="endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="Ingresa y solicita mascotas compartidas" id="9IQuVPM8JbpRJqIAN_n--18">
          <mxCell edge="1" parent="wTDkAryQ2UixTzWwTC2v-0" source="9IQuVPM8JbpRJqIAN_n--3" style="endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="9IQuVPM8JbpRJqIAN_n--4">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="549" y="381" />
              </Array>
              <mxPoint x="344" y="381" as="sourcePoint" />
              <mxPoint x="753" y="381" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="9IQuVPM8JbpRJqIAN_n--19" parent="wTDkAryQ2UixTzWwTC2v-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="6" vertex="1">
          <mxGeometry height="20" width="20" x="334" y="371" as="geometry" />
        </mxCell>
        <UserObject label="GET /pets/shared (auth)" mermaidId="e:FE-&gt;BE#1" mermaidBaseStyle="endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="GET /pets/shared (auth)" id="9IQuVPM8JbpRJqIAN_n--20">
          <mxCell edge="1" parent="wTDkAryQ2UixTzWwTC2v-0" source="9IQuVPM8JbpRJqIAN_n--4" style="endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="9IQuVPM8JbpRJqIAN_n--5">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="1014" y="427" />
              </Array>
              <mxPoint x="753" y="427" as="sourcePoint" />
              <mxPoint x="1275" y="427" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="9IQuVPM8JbpRJqIAN_n--21" parent="wTDkAryQ2UixTzWwTC2v-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="7" vertex="1">
          <mxGeometry height="20" width="20" x="743" y="417" as="geometry" />
        </mxCell>
        <UserObject label="" mermaidId="e:BE-&gt;BE#1" mermaidBaseStyle="edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=1;endArrow=block;endSize=9;verticalAlign=bottom;align=center;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="" id="9IQuVPM8JbpRJqIAN_n--22">
          <mxCell edge="1" parent="wTDkAryQ2UixTzWwTC2v-0" source="9IQuVPM8JbpRJqIAN_n--5" style="edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=1;endArrow=block;endSize=9;verticalAlign=bottom;align=center;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="9IQuVPM8JbpRJqIAN_n--5">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="1310" y="473" />
                <mxPoint x="1314" y="485" />
                <mxPoint x="1310" y="497" />
              </Array>
              <mxPoint x="1275" y="473" as="sourcePoint" />
              <mxPoint x="1275" y="497" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="9IQuVPM8JbpRJqIAN_n--23" parent="wTDkAryQ2UixTzWwTC2v-0" style="text;html=1;strokeColor=none;fillColor=none;align=center;verticalAlign=middle;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;fontColor=light-dark(#333333,#cccccc);" value="Filtra accesos activos y no expirados para Guest" vertex="1">
          <mxGeometry height="18" width="200" x="1175" y="447" as="geometry" />
        </mxCell>
        <mxCell id="9IQuVPM8JbpRJqIAN_n--24" parent="wTDkAryQ2UixTzWwTC2v-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="8" vertex="1">
          <mxGeometry height="20" width="20" x="1265" y="463" as="geometry" />
        </mxCell>
        <UserObject label="200 OK (Mascotas compartidas + rol vigente)" mermaidId="e:BE-&gt;FE#1" mermaidBaseStyle="dashed=1;fixDash=1;dashPattern=3 3;endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="200 OK (Mascotas compartidas + rol vigente)" id="9IQuVPM8JbpRJqIAN_n--25">
          <mxCell edge="1" parent="wTDkAryQ2UixTzWwTC2v-0" source="9IQuVPM8JbpRJqIAN_n--5" style="dashed=1;fixDash=1;dashPattern=3 3;endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="9IQuVPM8JbpRJqIAN_n--4">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="1014" y="549" />
              </Array>
              <mxPoint x="1275" y="549" as="sourcePoint" />
              <mxPoint x="753" y="549" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="9IQuVPM8JbpRJqIAN_n--26" parent="wTDkAryQ2UixTzWwTC2v-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="9" vertex="1">
          <mxGeometry height="20" width="20" x="1265" y="539" as="geometry" />
        </mxCell>
        <UserObject label="Muestra mascota X según permisos del rol" mermaidId="e:FE-&gt;Guest#0" mermaidBaseStyle="dashed=1;fixDash=1;dashPattern=3 3;endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="Muestra mascota X según permisos del rol" id="9IQuVPM8JbpRJqIAN_n--27">
          <mxCell edge="1" parent="wTDkAryQ2UixTzWwTC2v-0" source="9IQuVPM8JbpRJqIAN_n--4" style="dashed=1;fixDash=1;dashPattern=3 3;endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="9IQuVPM8JbpRJqIAN_n--3">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="549" y="595" />
              </Array>
              <mxPoint x="753" y="595" as="sourcePoint" />
              <mxPoint x="344" y="595" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="9IQuVPM8JbpRJqIAN_n--28" parent="wTDkAryQ2UixTzWwTC2v-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="10" vertex="1">
          <mxGeometry height="20" width="20" x="743" y="585" as="geometry" />
        </mxCell>
        <UserObject label="Abre vista de mapa y estado en vivo de mascota X" mermaidId="e:Guest-&gt;FE#1" mermaidBaseStyle="endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="Abre vista de mapa y estado en vivo de mascota X" id="9IQuVPM8JbpRJqIAN_n--29">
          <mxCell edge="1" parent="wTDkAryQ2UixTzWwTC2v-0" source="9IQuVPM8JbpRJqIAN_n--3" style="endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="9IQuVPM8JbpRJqIAN_n--4">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="549" y="641" />
              </Array>
              <mxPoint x="344" y="641" as="sourcePoint" />
              <mxPoint x="753" y="641" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="9IQuVPM8JbpRJqIAN_n--30" parent="wTDkAryQ2UixTzWwTC2v-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="11" vertex="1">
          <mxGeometry height="20" width="20" x="334" y="631" as="geometry" />
        </mxCell>
        <UserObject label="POST /embed-token (auth, { petId })" mermaidId="e:FE-&gt;BE#2" mermaidBaseStyle="endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="POST /embed-token (auth, { petId })" id="9IQuVPM8JbpRJqIAN_n--31">
          <mxCell edge="1" parent="wTDkAryQ2UixTzWwTC2v-0" source="9IQuVPM8JbpRJqIAN_n--4" style="endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="9IQuVPM8JbpRJqIAN_n--5">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="1014" y="687" />
              </Array>
              <mxPoint x="753" y="687" as="sourcePoint" />
              <mxPoint x="1275" y="687" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="9IQuVPM8JbpRJqIAN_n--32" parent="wTDkAryQ2UixTzWwTC2v-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="12" vertex="1">
          <mxGeometry height="20" width="20" x="743" y="677" as="geometry" />
        </mxCell>
        <UserObject label="" mermaidId="e:BE-&gt;BE#2" mermaidBaseStyle="edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=1;endArrow=block;endSize=9;verticalAlign=bottom;align=center;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="" id="9IQuVPM8JbpRJqIAN_n--33">
          <mxCell edge="1" parent="wTDkAryQ2UixTzWwTC2v-0" source="9IQuVPM8JbpRJqIAN_n--5" style="edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=1;endArrow=block;endSize=9;verticalAlign=bottom;align=center;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="9IQuVPM8JbpRJqIAN_n--5">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="1310" y="733" />
                <mxPoint x="1314" y="745" />
                <mxPoint x="1310" y="757" />
              </Array>
              <mxPoint x="1275" y="733" as="sourcePoint" />
              <mxPoint x="1275" y="757" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="9IQuVPM8JbpRJqIAN_n--34" parent="wTDkAryQ2UixTzWwTC2v-0" style="text;html=1;strokeColor=none;fillColor=none;align=center;verticalAlign=middle;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;fontColor=light-dark(#333333,#cccccc);" value="Verifica rol VIEWER/EDITOR y vigencia de acceso" vertex="1">
          <mxGeometry height="18" width="200" x="1175" y="707" as="geometry" />
        </mxCell>
        <mxCell id="9IQuVPM8JbpRJqIAN_n--35" parent="wTDkAryQ2UixTzWwTC2v-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="13" vertex="1">
          <mxGeometry height="20" width="20" x="1265" y="723" as="geometry" />
        </mxCell>
        <UserObject label="ob.embed.createToken(dispositivosAutorizados)" mermaidId="e:BE-&gt;Cloud#0" mermaidBaseStyle="endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="ob.embed.createToken(dispositivosAutorizados)" id="9IQuVPM8JbpRJqIAN_n--36">
          <mxCell edge="1" parent="wTDkAryQ2UixTzWwTC2v-0" source="9IQuVPM8JbpRJqIAN_n--5" style="endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="9IQuVPM8JbpRJqIAN_n--6">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="1472" y="809" />
              </Array>
              <mxPoint x="1275" y="809" as="sourcePoint" />
              <mxPoint x="1668" y="809" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="9IQuVPM8JbpRJqIAN_n--37" parent="wTDkAryQ2UixTzWwTC2v-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="14" vertex="1">
          <mxGeometry height="20" width="20" x="1265" y="799" as="geometry" />
        </mxCell>
        <UserObject label="EmbedToken (corta duración)" mermaidId="e:Cloud-&gt;BE#0" mermaidBaseStyle="dashed=1;fixDash=1;dashPattern=3 3;endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="EmbedToken (corta duración)" id="9IQuVPM8JbpRJqIAN_n--38">
          <mxCell edge="1" parent="wTDkAryQ2UixTzWwTC2v-0" source="9IQuVPM8JbpRJqIAN_n--6" style="dashed=1;fixDash=1;dashPattern=3 3;endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="9IQuVPM8JbpRJqIAN_n--5">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="1472" y="855" />
              </Array>
              <mxPoint x="1668" y="855" as="sourcePoint" />
              <mxPoint x="1275" y="855" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="9IQuVPM8JbpRJqIAN_n--39" parent="wTDkAryQ2UixTzWwTC2v-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="15" vertex="1">
          <mxGeometry height="20" width="20" x="1658" y="845" as="geometry" />
        </mxCell>
        <UserObject label="200 OK ({ token, expiresAt })" mermaidId="e:BE-&gt;FE#2" mermaidBaseStyle="dashed=1;fixDash=1;dashPattern=3 3;endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="200 OK ({ token, expiresAt })" id="9IQuVPM8JbpRJqIAN_n--40">
          <mxCell edge="1" parent="wTDkAryQ2UixTzWwTC2v-0" source="9IQuVPM8JbpRJqIAN_n--5" style="dashed=1;fixDash=1;dashPattern=3 3;endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="9IQuVPM8JbpRJqIAN_n--4">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="1014" y="901" />
              </Array>
              <mxPoint x="1275" y="901" as="sourcePoint" />
              <mxPoint x="753" y="901" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="9IQuVPM8JbpRJqIAN_n--41" parent="wTDkAryQ2UixTzWwTC2v-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="16" vertex="1">
          <mxGeometry height="20" width="20" x="1265" y="891" as="geometry" />
        </mxCell>
        <UserObject label="Renderiza DeviceMap y useDeviceStatus (@ovenbird/react)" mermaidId="e:FE-&gt;Cloud#0" mermaidBaseStyle="endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="Renderiza DeviceMap y useDeviceStatus (@ovenbird/react)" id="9IQuVPM8JbpRJqIAN_n--42">
          <mxCell edge="1" parent="wTDkAryQ2UixTzWwTC2v-0" source="9IQuVPM8JbpRJqIAN_n--4" style="endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="9IQuVPM8JbpRJqIAN_n--6">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="1211" y="947" />
              </Array>
              <mxPoint x="753" y="947" as="sourcePoint" />
              <mxPoint x="1668" y="947" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="9IQuVPM8JbpRJqIAN_n--43" parent="wTDkAryQ2UixTzWwTC2v-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="17" vertex="1">
          <mxGeometry height="20" width="20" x="743" y="937" as="geometry" />
        </mxCell>
        <UserObject label="Ubicación y estado en vivo" mermaidId="e:Cloud-&gt;FE#0" mermaidBaseStyle="dashed=1;fixDash=1;dashPattern=3 3;endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="Ubicación y estado en vivo" id="9IQuVPM8JbpRJqIAN_n--44">
          <mxCell edge="1" parent="wTDkAryQ2UixTzWwTC2v-0" source="9IQuVPM8JbpRJqIAN_n--6" style="dashed=1;fixDash=1;dashPattern=3 3;endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="9IQuVPM8JbpRJqIAN_n--4">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="1211" y="993" />
              </Array>
              <mxPoint x="1668" y="993" as="sourcePoint" />
              <mxPoint x="753" y="993" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="9IQuVPM8JbpRJqIAN_n--45" parent="wTDkAryQ2UixTzWwTC2v-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="18" vertex="1">
          <mxGeometry height="20" width="20" x="1658" y="983" as="geometry" />
        </mxCell>
      </root>
    </mxGraphModel>
  </diagram>
</mxfile>

```

## 3. Secuencia 2: Telemetría del Collar (Arduino Nano) hasta el Mapa

```drawio
<mxfile>
  <diagram id="LgYbT5BPb7nSvbbSpiz-" name="Página-1">
    <mxGraphModel dx="103" dy="1" grid="0" gridSize="10" guides="1" tooltips="0" connect="0" arrows="0" fold="0" page="0" pageScale="1" pageWidth="827" pageHeight="1169" math="0" shadow="0">
      <root>
        <mxCell id="yxqRNauz24w_xiKkIlsV-0" />
        <mxCell id="yxqRNauz24w_xiKkIlsV-1" parent="yxqRNauz24w_xiKkIlsV-0" />
        <UserObject label="" mermaidData="{&#xa;  &quot;data&quot;: &quot;sequenceDiagram\n    autonumber\n    participant Collar as Collar (Arduino Nano)\n    participant Unit as Unidad Usuario (ESP32)\n    participant App as App Ovenbird Smart\n    participant Cloud as Ovenbird IoT Cloud\n    participant FE as Frontend (Next.js)\n\n    Collar-&gt;&gt;Collar: Obtiene posición GPS (real o NMEA simulado) y arma trama\n    Collar-&gt;&gt;Unit: Transmite trama por Radio (LoRa / RadioSim)\n    Unit-&gt;&gt;Unit: Valida integridad/secuencia; ignora extensiones ajenas\n    Unit-&gt;&gt;App: Expone datos mediante perfil BLE\n    App-&gt;&gt;Cloud: Publica telemetría en tenant del grupo\n    Cloud--&gt;&gt;FE: Actualiza posición y estado en vivo en SDK React&quot;,&#xa;  &quot;config&quot;: null&#xa;}" id="b_Oxu4PfqQF12lBN4Deo-0">
          <mxCell connectable="0" parent="yxqRNauz24w_xiKkIlsV-1" style="group;transparentBounds=1;editIcon=1;lockedGroup=0;groupPadding=10;" vertex="1">
            <mxGeometry as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="Collar (Arduino Nano)" mermaidId="n:Collar" mermaidBaseStyle="html=1;shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;container=1;dropTarget=0;collapsible=0;recursiveResize=0;outlineConnect=0;portConstraint=eastwest;newEdgeStyle={&quot;edgeStyle&quot;:&quot;sequenceEdgeStyle&quot;,&quot;libavoidRouting&quot;:0,&quot;curved&quot;:0,&quot;rounded&quot;:0};lifelineDashed=0;strokeWidth=2;rounded=1;absoluteArcSize=1;arcSize=6;lifelineColor=light-dark(#9370DB,#cccccc);size=65;lifelineMirror=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="Collar (Arduino Nano)" id="yxqRNauz24w_xiKkIlsV-2">
          <mxCell parent="b_Oxu4PfqQF12lBN4Deo-0" style="html=1;shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;container=1;dropTarget=0;collapsible=0;recursiveResize=0;outlineConnect=0;portConstraint=eastwest;newEdgeStyle={&quot;edgeStyle&quot;:&quot;sequenceEdgeStyle&quot;,&quot;libavoidRouting&quot;:0,&quot;curved&quot;:0,&quot;rounded&quot;:0};lifelineDashed=0;strokeWidth=2;rounded=1;absoluteArcSize=1;arcSize=6;lifelineColor=light-dark(#9370DB,#cccccc);size=65;lifelineMirror=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="486" width="159" x="30" y="10" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="Unidad Usuario (ESP32)" mermaidId="n:Unit" mermaidBaseStyle="html=1;shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;container=1;dropTarget=0;collapsible=0;recursiveResize=0;outlineConnect=0;portConstraint=eastwest;newEdgeStyle={&quot;edgeStyle&quot;:&quot;sequenceEdgeStyle&quot;,&quot;libavoidRouting&quot;:0,&quot;curved&quot;:0,&quot;rounded&quot;:0};lifelineDashed=0;strokeWidth=2;rounded=1;absoluteArcSize=1;arcSize=6;lifelineColor=light-dark(#9370DB,#cccccc);size=65;lifelineMirror=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="Unidad Usuario (ESP32)" id="yxqRNauz24w_xiKkIlsV-3">
          <mxCell parent="b_Oxu4PfqQF12lBN4Deo-0" style="html=1;shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;container=1;dropTarget=0;collapsible=0;recursiveResize=0;outlineConnect=0;portConstraint=eastwest;newEdgeStyle={&quot;edgeStyle&quot;:&quot;sequenceEdgeStyle&quot;,&quot;libavoidRouting&quot;:0,&quot;curved&quot;:0,&quot;rounded&quot;:0};lifelineDashed=0;strokeWidth=2;rounded=1;absoluteArcSize=1;arcSize=6;lifelineColor=light-dark(#9370DB,#cccccc);size=65;lifelineMirror=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="486" width="171" x="399" y="10" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="App Ovenbird Smart" mermaidId="n:App" mermaidBaseStyle="html=1;shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;container=1;dropTarget=0;collapsible=0;recursiveResize=0;outlineConnect=0;portConstraint=eastwest;newEdgeStyle={&quot;edgeStyle&quot;:&quot;sequenceEdgeStyle&quot;,&quot;libavoidRouting&quot;:0,&quot;curved&quot;:0,&quot;rounded&quot;:0};lifelineDashed=0;strokeWidth=2;rounded=1;absoluteArcSize=1;arcSize=6;lifelineColor=light-dark(#9370DB,#cccccc);size=65;lifelineMirror=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="App Ovenbird Smart" id="yxqRNauz24w_xiKkIlsV-4">
          <mxCell parent="b_Oxu4PfqQF12lBN4Deo-0" style="html=1;shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;container=1;dropTarget=0;collapsible=0;recursiveResize=0;outlineConnect=0;portConstraint=eastwest;newEdgeStyle={&quot;edgeStyle&quot;:&quot;sequenceEdgeStyle&quot;,&quot;libavoidRouting&quot;:0,&quot;curved&quot;:0,&quot;rounded&quot;:0};lifelineDashed=0;strokeWidth=2;rounded=1;absoluteArcSize=1;arcSize=6;lifelineColor=light-dark(#9370DB,#cccccc);size=65;lifelineMirror=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="486" width="150" x="702" y="10" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="Ovenbird IoT Cloud" mermaidId="n:Cloud" mermaidBaseStyle="html=1;shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;container=1;dropTarget=0;collapsible=0;recursiveResize=0;outlineConnect=0;portConstraint=eastwest;newEdgeStyle={&quot;edgeStyle&quot;:&quot;sequenceEdgeStyle&quot;,&quot;libavoidRouting&quot;:0,&quot;curved&quot;:0,&quot;rounded&quot;:0};lifelineDashed=0;strokeWidth=2;rounded=1;absoluteArcSize=1;arcSize=6;lifelineColor=light-dark(#9370DB,#cccccc);size=65;lifelineMirror=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="Ovenbird IoT Cloud" id="yxqRNauz24w_xiKkIlsV-5">
          <mxCell parent="b_Oxu4PfqQF12lBN4Deo-0" style="html=1;shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;container=1;dropTarget=0;collapsible=0;recursiveResize=0;outlineConnect=0;portConstraint=eastwest;newEdgeStyle={&quot;edgeStyle&quot;:&quot;sequenceEdgeStyle&quot;,&quot;libavoidRouting&quot;:0,&quot;curved&quot;:0,&quot;rounded&quot;:0};lifelineDashed=0;strokeWidth=2;rounded=1;absoluteArcSize=1;arcSize=6;lifelineColor=light-dark(#9370DB,#cccccc);size=65;lifelineMirror=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="486" width="150" x="1032" y="10" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="Frontend (Next.js)" mermaidId="n:FE" mermaidBaseStyle="html=1;shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;container=1;dropTarget=0;collapsible=0;recursiveResize=0;outlineConnect=0;portConstraint=eastwest;newEdgeStyle={&quot;edgeStyle&quot;:&quot;sequenceEdgeStyle&quot;,&quot;libavoidRouting&quot;:0,&quot;curved&quot;:0,&quot;rounded&quot;:0};lifelineDashed=0;strokeWidth=2;rounded=1;absoluteArcSize=1;arcSize=6;lifelineColor=light-dark(#9370DB,#cccccc);size=65;lifelineMirror=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="Frontend (Next.js)" id="yxqRNauz24w_xiKkIlsV-6">
          <mxCell parent="b_Oxu4PfqQF12lBN4Deo-0" style="html=1;shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;container=1;dropTarget=0;collapsible=0;recursiveResize=0;outlineConnect=0;portConstraint=eastwest;newEdgeStyle={&quot;edgeStyle&quot;:&quot;sequenceEdgeStyle&quot;,&quot;libavoidRouting&quot;:0,&quot;curved&quot;:0,&quot;rounded&quot;:0};lifelineDashed=0;strokeWidth=2;rounded=1;absoluteArcSize=1;arcSize=6;lifelineColor=light-dark(#9370DB,#cccccc);size=65;lifelineMirror=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="486" width="150" x="1431" y="10" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:Collar-&gt;Collar#0" mermaidBaseStyle="edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=1;endArrow=block;endSize=9;verticalAlign=bottom;align=center;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="" id="yxqRNauz24w_xiKkIlsV-7">
          <mxCell edge="1" parent="b_Oxu4PfqQF12lBN4Deo-0" source="yxqRNauz24w_xiKkIlsV-2" style="edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=1;endArrow=block;endSize=9;verticalAlign=bottom;align=center;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="yxqRNauz24w_xiKkIlsV-2">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="145" y="121" />
                <mxPoint x="149" y="133" />
                <mxPoint x="145" y="145" />
              </Array>
              <mxPoint x="110" y="121" as="sourcePoint" />
              <mxPoint x="110" y="145" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="yxqRNauz24w_xiKkIlsV-8" parent="b_Oxu4PfqQF12lBN4Deo-0" style="text;html=1;strokeColor=none;fillColor=none;align=center;verticalAlign=middle;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;fontColor=light-dark(#333333,#cccccc);" value="Obtiene posición GPS (real o NMEA simulado) y arma trama" vertex="1">
          <mxGeometry height="18" width="200" x="10" y="95" as="geometry" />
        </mxCell>
        <mxCell id="yxqRNauz24w_xiKkIlsV-9" parent="b_Oxu4PfqQF12lBN4Deo-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="1" vertex="1">
          <mxGeometry height="20" width="20" x="100" y="111" as="geometry" />
        </mxCell>
        <UserObject label="Transmite trama por Radio (LoRa / RadioSim)" mermaidId="e:Collar-&gt;Unit#0" mermaidBaseStyle="endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="Transmite trama por Radio (LoRa / RadioSim)" id="yxqRNauz24w_xiKkIlsV-10">
          <mxCell edge="1" parent="b_Oxu4PfqQF12lBN4Deo-0" source="yxqRNauz24w_xiKkIlsV-2" style="endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="yxqRNauz24w_xiKkIlsV-3">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="297" y="197" />
              </Array>
              <mxPoint x="110" y="197" as="sourcePoint" />
              <mxPoint x="485" y="197" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="yxqRNauz24w_xiKkIlsV-11" parent="b_Oxu4PfqQF12lBN4Deo-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="2" vertex="1">
          <mxGeometry height="20" width="20" x="100" y="187" as="geometry" />
        </mxCell>
        <UserObject label="" mermaidId="e:Unit-&gt;Unit#0" mermaidBaseStyle="edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=1;endArrow=block;endSize=9;verticalAlign=bottom;align=center;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="" id="yxqRNauz24w_xiKkIlsV-12">
          <mxCell edge="1" parent="b_Oxu4PfqQF12lBN4Deo-0" source="yxqRNauz24w_xiKkIlsV-3" style="edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=1;endArrow=block;endSize=9;verticalAlign=bottom;align=center;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="yxqRNauz24w_xiKkIlsV-3">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="520" y="243" />
                <mxPoint x="524" y="255" />
                <mxPoint x="520" y="267" />
              </Array>
              <mxPoint x="485" y="243" as="sourcePoint" />
              <mxPoint x="485" y="267" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="yxqRNauz24w_xiKkIlsV-13" parent="b_Oxu4PfqQF12lBN4Deo-0" style="text;html=1;strokeColor=none;fillColor=none;align=center;verticalAlign=middle;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;fontColor=light-dark(#333333,#cccccc);" value="Valida integridad/secuencia; ignora extensiones ajenas" vertex="1">
          <mxGeometry height="18" width="200" x="385" y="217" as="geometry" />
        </mxCell>
        <mxCell id="yxqRNauz24w_xiKkIlsV-14" parent="b_Oxu4PfqQF12lBN4Deo-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="3" vertex="1">
          <mxGeometry height="20" width="20" x="475" y="233" as="geometry" />
        </mxCell>
        <UserObject label="Expone datos mediante perfil BLE" mermaidId="e:Unit-&gt;App#0" mermaidBaseStyle="endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="Expone datos mediante perfil BLE" id="yxqRNauz24w_xiKkIlsV-15">
          <mxCell edge="1" parent="b_Oxu4PfqQF12lBN4Deo-0" source="yxqRNauz24w_xiKkIlsV-3" style="endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="yxqRNauz24w_xiKkIlsV-4">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="631" y="319" />
              </Array>
              <mxPoint x="485" y="319" as="sourcePoint" />
              <mxPoint x="777" y="319" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="yxqRNauz24w_xiKkIlsV-16" parent="b_Oxu4PfqQF12lBN4Deo-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="4" vertex="1">
          <mxGeometry height="20" width="20" x="475" y="309" as="geometry" />
        </mxCell>
        <UserObject label="Publica telemetría en tenant del grupo" mermaidId="e:App-&gt;Cloud#0" mermaidBaseStyle="endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="Publica telemetría en tenant del grupo" id="yxqRNauz24w_xiKkIlsV-17">
          <mxCell edge="1" parent="b_Oxu4PfqQF12lBN4Deo-0" source="yxqRNauz24w_xiKkIlsV-4" style="endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="yxqRNauz24w_xiKkIlsV-5">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="942" y="365" />
              </Array>
              <mxPoint x="777" y="365" as="sourcePoint" />
              <mxPoint x="1107" y="365" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="yxqRNauz24w_xiKkIlsV-18" parent="b_Oxu4PfqQF12lBN4Deo-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="5" vertex="1">
          <mxGeometry height="20" width="20" x="767" y="355" as="geometry" />
        </mxCell>
        <UserObject label="Actualiza posición y estado en vivo en SDK React" mermaidId="e:Cloud-&gt;FE#0" mermaidBaseStyle="dashed=1;fixDash=1;dashPattern=3 3;endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="Actualiza posición y estado en vivo en SDK React" id="yxqRNauz24w_xiKkIlsV-19">
          <mxCell edge="1" parent="b_Oxu4PfqQF12lBN4Deo-0" source="yxqRNauz24w_xiKkIlsV-5" style="dashed=1;fixDash=1;dashPattern=3 3;endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="yxqRNauz24w_xiKkIlsV-6">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="1307" y="411" />
              </Array>
              <mxPoint x="1107" y="411" as="sourcePoint" />
              <mxPoint x="1506" y="411" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="yxqRNauz24w_xiKkIlsV-20" parent="b_Oxu4PfqQF12lBN4Deo-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="6" vertex="1">
          <mxGeometry height="20" width="20" x="1097" y="401" as="geometry" />
        </mxCell>
      </root>
    </mxGraphModel>
  </diagram>
</mxfile>

```

## 4. Secuencia 3: Verificación de Autorización al Expirar o Revocar un Acceso

```drawio
<mxfile>
  <diagram id="d91Cfoxurr6GELgNMHwz" name="Página-1">
    <mxGraphModel dx="2" dy="1" grid="0" gridSize="10" guides="1" tooltips="0" connect="0" arrows="0" fold="0" page="0" pageScale="1" pageWidth="827" pageHeight="1169" math="0" shadow="0">
      <root>
        <mxCell id="X_SqycU4cq2IWqceThGa-0" />
        <mxCell id="X_SqycU4cq2IWqceThGa-1" parent="X_SqycU4cq2IWqceThGa-0" />
        <UserObject label="" mermaidData="{&#xa;  &quot;data&quot;: &quot;sequenceDiagram\n    autonumber\n    actor Owner as Dueño de Mascota\n    actor Guest as Usuario Invitado\n    participant FE as Frontend (Next.js)\n    participant BE as Backend (NestJS)\n\n    Owner-&gt;&gt;FE: Revoca acceso de Invitado sobre mascota X\n    FE-&gt;&gt;BE: DELETE /pets/:petId/shares/:shareId (auth)\n    BE-&gt;&gt;BE: Valida propiedad y marca acceso como revocado\n    BE--&gt;&gt;FE: 204 No Content\n\n    Guest-&gt;&gt;FE: Intenta solicitar token de embebido o comando para mascota X\n    FE-&gt;&gt;BE: POST /embed-token (auth, { petId })\n    BE-&gt;&gt;BE: Evalúa permiso -&gt; revocado o expirado\n    BE--&gt;&gt;FE: 403 Forbidden (acceso denegado)\n    FE--&gt;&gt;Guest: Muestra mensaje de error claro sin exponer internos&quot;,&#xa;  &quot;config&quot;: null&#xa;}" id="fnJd92cx9f3CEDPUF8BV-0">
          <mxCell connectable="0" parent="X_SqycU4cq2IWqceThGa-1" style="group;transparentBounds=1;editIcon=1;lockedGroup=0;groupPadding=10;" vertex="1">
            <mxGeometry as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="Dueño de Mascota" mermaidId="n:Owner" mermaidBaseStyle="html=1;shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;container=1;dropTarget=0;collapsible=0;recursiveResize=0;outlineConnect=0;portConstraint=eastwest;newEdgeStyle={&quot;edgeStyle&quot;:&quot;sequenceEdgeStyle&quot;,&quot;libavoidRouting&quot;:0,&quot;curved&quot;:0,&quot;rounded&quot;:0};lifelineDashed=0;strokeWidth=2;rounded=1;absoluteArcSize=1;arcSize=6;lifelineColor=light-dark(#9370DB,#cccccc);participant=seqActorStick;verticalAlign=bottom;align=center;spacingBottom=4;size=90;lifelineMirror=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="Dueño de Mascota" id="X_SqycU4cq2IWqceThGa-2">
          <mxCell parent="fnJd92cx9f3CEDPUF8BV-0" style="html=1;shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;container=1;dropTarget=0;collapsible=0;recursiveResize=0;outlineConnect=0;portConstraint=eastwest;newEdgeStyle={&quot;edgeStyle&quot;:&quot;sequenceEdgeStyle&quot;,&quot;libavoidRouting&quot;:0,&quot;curved&quot;:0,&quot;rounded&quot;:0};lifelineDashed=0;strokeWidth=2;rounded=1;absoluteArcSize=1;arcSize=6;lifelineColor=light-dark(#9370DB,#cccccc);participant=seqActorStick;verticalAlign=bottom;align=center;spacingBottom=4;size=90;lifelineMirror=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="649" width="150" x="10" y="10" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="Usuario Invitado" mermaidId="n:Guest" mermaidBaseStyle="html=1;shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;container=1;dropTarget=0;collapsible=0;recursiveResize=0;outlineConnect=0;portConstraint=eastwest;newEdgeStyle={&quot;edgeStyle&quot;:&quot;sequenceEdgeStyle&quot;,&quot;libavoidRouting&quot;:0,&quot;curved&quot;:0,&quot;rounded&quot;:0};lifelineDashed=0;strokeWidth=2;rounded=1;absoluteArcSize=1;arcSize=6;lifelineColor=light-dark(#9370DB,#cccccc);participant=seqActorStick;verticalAlign=bottom;align=center;spacingBottom=4;size=90;lifelineMirror=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="Usuario Invitado" id="X_SqycU4cq2IWqceThGa-3">
          <mxCell parent="fnJd92cx9f3CEDPUF8BV-0" style="html=1;shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;container=1;dropTarget=0;collapsible=0;recursiveResize=0;outlineConnect=0;portConstraint=eastwest;newEdgeStyle={&quot;edgeStyle&quot;:&quot;sequenceEdgeStyle&quot;,&quot;libavoidRouting&quot;:0,&quot;curved&quot;:0,&quot;rounded&quot;:0};lifelineDashed=0;strokeWidth=2;rounded=1;absoluteArcSize=1;arcSize=6;lifelineColor=light-dark(#9370DB,#cccccc);participant=seqActorStick;verticalAlign=bottom;align=center;spacingBottom=4;size=90;lifelineMirror=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="649" width="150" x="210" y="10" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="Frontend (Next.js)" mermaidId="n:FE" mermaidBaseStyle="html=1;shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;container=1;dropTarget=0;collapsible=0;recursiveResize=0;outlineConnect=0;portConstraint=eastwest;newEdgeStyle={&quot;edgeStyle&quot;:&quot;sequenceEdgeStyle&quot;,&quot;libavoidRouting&quot;:0,&quot;curved&quot;:0,&quot;rounded&quot;:0};lifelineDashed=0;strokeWidth=2;rounded=1;absoluteArcSize=1;arcSize=6;lifelineColor=light-dark(#9370DB,#cccccc);size=65;lifelineMirror=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="Frontend (Next.js)" id="X_SqycU4cq2IWqceThGa-4">
          <mxCell parent="fnJd92cx9f3CEDPUF8BV-0" style="html=1;shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;container=1;dropTarget=0;collapsible=0;recursiveResize=0;outlineConnect=0;portConstraint=eastwest;newEdgeStyle={&quot;edgeStyle&quot;:&quot;sequenceEdgeStyle&quot;,&quot;libavoidRouting&quot;:0,&quot;curved&quot;:0,&quot;rounded&quot;:0};lifelineDashed=0;strokeWidth=2;rounded=1;absoluteArcSize=1;arcSize=6;lifelineColor=light-dark(#9370DB,#cccccc);size=65;lifelineMirror=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="624" width="150" x="715" y="10" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="Backend (NestJS)" mermaidId="n:BE" mermaidBaseStyle="html=1;shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;container=1;dropTarget=0;collapsible=0;recursiveResize=0;outlineConnect=0;portConstraint=eastwest;newEdgeStyle={&quot;edgeStyle&quot;:&quot;sequenceEdgeStyle&quot;,&quot;libavoidRouting&quot;:0,&quot;curved&quot;:0,&quot;rounded&quot;:0};lifelineDashed=0;strokeWidth=2;rounded=1;absoluteArcSize=1;arcSize=6;lifelineColor=light-dark(#9370DB,#cccccc);size=65;lifelineMirror=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="Backend (NestJS)" id="X_SqycU4cq2IWqceThGa-5">
          <mxCell parent="fnJd92cx9f3CEDPUF8BV-0" style="html=1;shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;container=1;dropTarget=0;collapsible=0;recursiveResize=0;outlineConnect=0;portConstraint=eastwest;newEdgeStyle={&quot;edgeStyle&quot;:&quot;sequenceEdgeStyle&quot;,&quot;libavoidRouting&quot;:0,&quot;curved&quot;:0,&quot;rounded&quot;:0};lifelineDashed=0;strokeWidth=2;rounded=1;absoluteArcSize=1;arcSize=6;lifelineColor=light-dark(#9370DB,#cccccc);size=65;lifelineMirror=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="624" width="150" x="1082" y="10" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="Revoca acceso de Invitado sobre mascota X" mermaidId="e:Owner-&gt;FE#0" mermaidBaseStyle="endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="Revoca acceso de Invitado sobre mascota X" id="X_SqycU4cq2IWqceThGa-6">
          <mxCell edge="1" parent="fnJd92cx9f3CEDPUF8BV-0" source="X_SqycU4cq2IWqceThGa-2" style="endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="X_SqycU4cq2IWqceThGa-4">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="438" y="121" />
              </Array>
              <mxPoint x="85" y="121" as="sourcePoint" />
              <mxPoint x="790" y="121" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="X_SqycU4cq2IWqceThGa-7" parent="fnJd92cx9f3CEDPUF8BV-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="1" vertex="1">
          <mxGeometry height="20" width="20" x="75" y="111" as="geometry" />
        </mxCell>
        <UserObject label="DELETE /pets/:petId/shares/:shareId (auth)" mermaidId="e:FE-&gt;BE#0" mermaidBaseStyle="endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="DELETE /pets/:petId/shares/:shareId (auth)" id="X_SqycU4cq2IWqceThGa-8">
          <mxCell edge="1" parent="fnJd92cx9f3CEDPUF8BV-0" source="X_SqycU4cq2IWqceThGa-4" style="endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="X_SqycU4cq2IWqceThGa-5">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="974" y="167" />
              </Array>
              <mxPoint x="790" y="167" as="sourcePoint" />
              <mxPoint x="1157" y="167" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="X_SqycU4cq2IWqceThGa-9" parent="fnJd92cx9f3CEDPUF8BV-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="2" vertex="1">
          <mxGeometry height="20" width="20" x="780" y="157" as="geometry" />
        </mxCell>
        <UserObject label="" mermaidId="e:BE-&gt;BE#0" mermaidBaseStyle="edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=1;endArrow=block;endSize=9;verticalAlign=bottom;align=center;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="" id="X_SqycU4cq2IWqceThGa-10">
          <mxCell edge="1" parent="fnJd92cx9f3CEDPUF8BV-0" source="X_SqycU4cq2IWqceThGa-5" style="edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=1;endArrow=block;endSize=9;verticalAlign=bottom;align=center;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="X_SqycU4cq2IWqceThGa-5">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="1192" y="213" />
                <mxPoint x="1196" y="225" />
                <mxPoint x="1192" y="237" />
              </Array>
              <mxPoint x="1157" y="213" as="sourcePoint" />
              <mxPoint x="1157" y="237" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="X_SqycU4cq2IWqceThGa-11" parent="fnJd92cx9f3CEDPUF8BV-0" style="text;html=1;strokeColor=none;fillColor=none;align=center;verticalAlign=middle;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;fontColor=light-dark(#333333,#cccccc);" value="Valida propiedad y marca acceso como revocado" vertex="1">
          <mxGeometry height="18" width="200" x="1057" y="187" as="geometry" />
        </mxCell>
        <mxCell id="X_SqycU4cq2IWqceThGa-12" parent="fnJd92cx9f3CEDPUF8BV-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="3" vertex="1">
          <mxGeometry height="20" width="20" x="1147" y="203" as="geometry" />
        </mxCell>
        <UserObject label="204 No Content" mermaidId="e:BE-&gt;FE#0" mermaidBaseStyle="dashed=1;fixDash=1;dashPattern=3 3;endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="204 No Content" id="X_SqycU4cq2IWqceThGa-13">
          <mxCell edge="1" parent="fnJd92cx9f3CEDPUF8BV-0" source="X_SqycU4cq2IWqceThGa-5" style="dashed=1;fixDash=1;dashPattern=3 3;endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="X_SqycU4cq2IWqceThGa-4">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="974" y="289" />
              </Array>
              <mxPoint x="1157" y="289" as="sourcePoint" />
              <mxPoint x="790" y="289" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="X_SqycU4cq2IWqceThGa-14" parent="fnJd92cx9f3CEDPUF8BV-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="4" vertex="1">
          <mxGeometry height="20" width="20" x="1147" y="279" as="geometry" />
        </mxCell>
        <UserObject label="Intenta solicitar token de embebido o comando para mascota X" mermaidId="e:Guest-&gt;FE#0" mermaidBaseStyle="endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="Intenta solicitar token de embebido o comando para mascota X" id="X_SqycU4cq2IWqceThGa-15">
          <mxCell edge="1" parent="fnJd92cx9f3CEDPUF8BV-0" source="X_SqycU4cq2IWqceThGa-3" style="endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="X_SqycU4cq2IWqceThGa-4">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="538" y="335" />
              </Array>
              <mxPoint x="285" y="335" as="sourcePoint" />
              <mxPoint x="790" y="335" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="X_SqycU4cq2IWqceThGa-16" parent="fnJd92cx9f3CEDPUF8BV-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="5" vertex="1">
          <mxGeometry height="20" width="20" x="275" y="325" as="geometry" />
        </mxCell>
        <UserObject label="POST /embed-token (auth, { petId })" mermaidId="e:FE-&gt;BE#1" mermaidBaseStyle="endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="POST /embed-token (auth, { petId })" id="X_SqycU4cq2IWqceThGa-17">
          <mxCell edge="1" parent="fnJd92cx9f3CEDPUF8BV-0" source="X_SqycU4cq2IWqceThGa-4" style="endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="X_SqycU4cq2IWqceThGa-5">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="974" y="381" />
              </Array>
              <mxPoint x="790" y="381" as="sourcePoint" />
              <mxPoint x="1157" y="381" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="X_SqycU4cq2IWqceThGa-18" parent="fnJd92cx9f3CEDPUF8BV-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="6" vertex="1">
          <mxGeometry height="20" width="20" x="780" y="371" as="geometry" />
        </mxCell>
        <UserObject label="" mermaidId="e:BE-&gt;BE#1" mermaidBaseStyle="edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=1;endArrow=block;endSize=9;verticalAlign=bottom;align=center;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="" id="X_SqycU4cq2IWqceThGa-19">
          <mxCell edge="1" parent="fnJd92cx9f3CEDPUF8BV-0" source="X_SqycU4cq2IWqceThGa-5" style="edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=1;endArrow=block;endSize=9;verticalAlign=bottom;align=center;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="X_SqycU4cq2IWqceThGa-5">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="1192" y="427" />
                <mxPoint x="1196" y="439" />
                <mxPoint x="1192" y="451" />
              </Array>
              <mxPoint x="1157" y="427" as="sourcePoint" />
              <mxPoint x="1157" y="451" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="X_SqycU4cq2IWqceThGa-20" parent="fnJd92cx9f3CEDPUF8BV-0" style="text;html=1;strokeColor=none;fillColor=none;align=center;verticalAlign=middle;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;fontColor=light-dark(#333333,#cccccc);" value="Evalúa permiso -&gt; revocado o expirado" vertex="1">
          <mxGeometry height="18" width="200" x="1057" y="401" as="geometry" />
        </mxCell>
        <mxCell id="X_SqycU4cq2IWqceThGa-21" parent="fnJd92cx9f3CEDPUF8BV-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="7" vertex="1">
          <mxGeometry height="20" width="20" x="1147" y="417" as="geometry" />
        </mxCell>
        <UserObject label="403 Forbidden (acceso denegado)" mermaidId="e:BE-&gt;FE#1" mermaidBaseStyle="dashed=1;fixDash=1;dashPattern=3 3;endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="403 Forbidden (acceso denegado)" id="X_SqycU4cq2IWqceThGa-22">
          <mxCell edge="1" parent="fnJd92cx9f3CEDPUF8BV-0" source="X_SqycU4cq2IWqceThGa-5" style="dashed=1;fixDash=1;dashPattern=3 3;endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="X_SqycU4cq2IWqceThGa-4">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="974" y="503" />
              </Array>
              <mxPoint x="1157" y="503" as="sourcePoint" />
              <mxPoint x="790" y="503" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="X_SqycU4cq2IWqceThGa-23" parent="fnJd92cx9f3CEDPUF8BV-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="8" vertex="1">
          <mxGeometry height="20" width="20" x="1147" y="493" as="geometry" />
        </mxCell>
        <UserObject label="Muestra mensaje de error claro sin exponer internos" mermaidId="e:FE-&gt;Guest#0" mermaidBaseStyle="dashed=1;fixDash=1;dashPattern=3 3;endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="Muestra mensaje de error claro sin exponer internos" id="X_SqycU4cq2IWqceThGa-24">
          <mxCell edge="1" parent="fnJd92cx9f3CEDPUF8BV-0" source="X_SqycU4cq2IWqceThGa-4" style="dashed=1;fixDash=1;dashPattern=3 3;endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="X_SqycU4cq2IWqceThGa-3">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="538" y="549" />
              </Array>
              <mxPoint x="790" y="549" as="sourcePoint" />
              <mxPoint x="285" y="549" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="X_SqycU4cq2IWqceThGa-25" parent="fnJd92cx9f3CEDPUF8BV-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="9" vertex="1">
          <mxGeometry height="20" width="20" x="780" y="539" as="geometry" />
        </mxCell>
      </root>
    </mxGraphModel>
  </diagram>
</mxfile>

```