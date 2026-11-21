# Diagrama de Secuencia — Diseño Interno del Backend NestJS (Compartir Mascota y Roles)

## 1. Propósito
Detallar la interacción interna entre los componentes del backend NestJS (**Guard/Middleware de Autenticación**, **Pipe/DTO**, **Controller**, **Service de Autorización/Compartición**, **Repository** y **Cliente/Servicio de Ovenbird**) al procesar una operación protegida por rol y vigencia temporal en la variante del **Grupo 6**.

## 2. Secuencia interna: Invitado solicita Token de Embebido para una Mascota Compartida

```drawio
<mxfile>
  <diagram id="Eje3ScUGIGbYNfU_-Wvw" name="Página-1">
    <mxGraphModel dx="2" dy="1" grid="0" gridSize="10" guides="1" tooltips="0" connect="0" arrows="0" fold="0" page="0" pageScale="1" pageWidth="827" pageHeight="1169" math="0" shadow="0">
      <root>
        <mxCell id="CphOxfNwaCEpr62p3XQM-0" />
        <mxCell id="CphOxfNwaCEpr62p3XQM-1" parent="CphOxfNwaCEpr62p3XQM-0" />
        <UserObject label="" mermaidData="{&#xa;  &quot;data&quot;: &quot;sequenceDiagram\n    autonumber\n    participant Client as Cliente HTTP (Next.js)\n    participant Auth as AuthGuard / AuthContext\n    participant Pipe as ValidationPipe &amp; DTO\n    participant Ctrl as DevicesController\n    participant ShareSvc as SharingService\n    participant ShareRepo as SharingRepository\n    participant PetRepo as PetRepository\n    participant ObSvc as OvenbirdService\n    participant ObSDK as @ovenbird/node\n\n    Client-&gt;&gt;Auth: POST /embed-token { petId } + Credencial Auth\n    Auth-&gt;&gt;Auth: Verifica identidad y adjunta currentUser\n    Auth-&gt;&gt;Pipe: Pasa request al handler\n    Pipe-&gt;&gt;Pipe: Valida estructura de EmbedTokenRequestDTO\n    Pipe-&gt;&gt;Ctrl: createEmbedToken(dto, currentUser)\n\n    Ctrl-&gt;&gt;ShareSvc: resolveAuthorizedDevices(currentUser.id, dto.petId)\n    ShareSvc-&gt;&gt;PetRepo: findById(petId)\n    PetRepo--&gt;&gt;ShareSvc: Mascota (o null)\n\n    alt Mascota no existe\n        ShareSvc--&gt;&gt;Ctrl: lanza NotFoundException (404)\n        Ctrl--&gt;&gt;Client: 404 Not Found (formato error coherente)\n    else Mascota existe\n        alt currentUser.id == mascota.duenoId\n            ShareSvc-&gt;&gt;ShareSvc: Autorizado como OWNER\n        else Usuario no es dueño\n            ShareSvc-&gt;&gt;ShareRepo: findActiveShare(petId, currentUser.id)\n            ShareRepo--&gt;&gt;ShareSvc: AccesoCompartido (o null)\n            alt Sin acceso o revocado o expiraEn &lt;= ahora\n                ShareSvc--&gt;&gt;Ctrl: lanza ForbiddenException (403)\n                Ctrl--&gt;&gt;Client: 403 Forbidden\n            else Acceso vigente con rol VIEWER o EDITOR\n                ShareSvc-&gt;&gt;ShareSvc: Verifica que el rol habilite VER_UBICACION\n            end\n        end\n\n        ShareSvc--&gt;&gt;Ctrl: Lista de dispositivos autorizados\n        Ctrl-&gt;&gt;ObSvc: createEmbedTokenForDevices(devicesIds)\n        ObSvc-&gt;&gt;ObSDK: ob.embed.createToken(...)\n        ObSDK--&gt;&gt;ObSvc: { token, expiresAt }\n        ObSvc--&gt;&gt;Ctrl: EmbedTokenDto\n        Ctrl--&gt;&gt;Client: 200 OK { token, expiresAt }\n    end&quot;,&#xa;  &quot;config&quot;: null&#xa;}" id="Rrxy6ZhH-SJZ6aFsiDOG-0">
          <mxCell connectable="0" parent="CphOxfNwaCEpr62p3XQM-1" style="group;transparentBounds=1;editIcon=1;lockedGroup=0;groupPadding=10;" vertex="1">
            <mxGeometry as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="Cliente HTTP (Next.js)" mermaidId="n:Client" mermaidBaseStyle="html=1;shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;container=1;dropTarget=0;collapsible=0;recursiveResize=0;outlineConnect=0;portConstraint=eastwest;newEdgeStyle={&quot;edgeStyle&quot;:&quot;sequenceEdgeStyle&quot;,&quot;libavoidRouting&quot;:0,&quot;curved&quot;:0,&quot;rounded&quot;:0};lifelineDashed=0;strokeWidth=2;rounded=1;absoluteArcSize=1;arcSize=6;lifelineColor=light-dark(#9370DB,#cccccc);size=65;lifelineMirror=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="Cliente HTTP (Next.js)" id="CphOxfNwaCEpr62p3XQM-2">
          <mxCell parent="Rrxy6ZhH-SJZ6aFsiDOG-0" style="html=1;shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;container=1;dropTarget=0;collapsible=0;recursiveResize=0;outlineConnect=0;portConstraint=eastwest;newEdgeStyle={&quot;edgeStyle&quot;:&quot;sequenceEdgeStyle&quot;,&quot;libavoidRouting&quot;:0,&quot;curved&quot;:0,&quot;rounded&quot;:0};lifelineDashed=0;strokeWidth=2;rounded=1;absoluteArcSize=1;arcSize=6;lifelineColor=light-dark(#9370DB,#cccccc);size=65;lifelineMirror=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="1612" width="166" x="10" y="10" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="AuthGuard / AuthContext" mermaidId="n:Auth" mermaidBaseStyle="html=1;shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;container=1;dropTarget=0;collapsible=0;recursiveResize=0;outlineConnect=0;portConstraint=eastwest;newEdgeStyle={&quot;edgeStyle&quot;:&quot;sequenceEdgeStyle&quot;,&quot;libavoidRouting&quot;:0,&quot;curved&quot;:0,&quot;rounded&quot;:0};lifelineDashed=0;strokeWidth=2;rounded=1;absoluteArcSize=1;arcSize=6;lifelineColor=light-dark(#9370DB,#cccccc);size=65;lifelineMirror=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="AuthGuard / AuthContext" id="CphOxfNwaCEpr62p3XQM-3">
          <mxCell parent="Rrxy6ZhH-SJZ6aFsiDOG-0" style="html=1;shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;container=1;dropTarget=0;collapsible=0;recursiveResize=0;outlineConnect=0;portConstraint=eastwest;newEdgeStyle={&quot;edgeStyle&quot;:&quot;sequenceEdgeStyle&quot;,&quot;libavoidRouting&quot;:0,&quot;curved&quot;:0,&quot;rounded&quot;:0};lifelineDashed=0;strokeWidth=2;rounded=1;absoluteArcSize=1;arcSize=6;lifelineColor=light-dark(#9370DB,#cccccc);size=65;lifelineMirror=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="1612" width="187" x="390" y="10" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="ValidationPipe &amp; DTO" mermaidId="n:Pipe" mermaidBaseStyle="html=1;shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;container=1;dropTarget=0;collapsible=0;recursiveResize=0;outlineConnect=0;portConstraint=eastwest;newEdgeStyle={&quot;edgeStyle&quot;:&quot;sequenceEdgeStyle&quot;,&quot;libavoidRouting&quot;:0,&quot;curved&quot;:0,&quot;rounded&quot;:0};lifelineDashed=0;strokeWidth=2;rounded=1;absoluteArcSize=1;arcSize=6;lifelineColor=light-dark(#9370DB,#cccccc);size=65;lifelineMirror=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="ValidationPipe &amp; DTO" id="CphOxfNwaCEpr62p3XQM-4">
          <mxCell parent="Rrxy6ZhH-SJZ6aFsiDOG-0" style="html=1;shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;container=1;dropTarget=0;collapsible=0;recursiveResize=0;outlineConnect=0;portConstraint=eastwest;newEdgeStyle={&quot;edgeStyle&quot;:&quot;sequenceEdgeStyle&quot;,&quot;libavoidRouting&quot;:0,&quot;curved&quot;:0,&quot;rounded&quot;:0};lifelineDashed=0;strokeWidth=2;rounded=1;absoluteArcSize=1;arcSize=6;lifelineColor=light-dark(#9370DB,#cccccc);size=65;lifelineMirror=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="1612" width="156" x="627" y="10" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="DevicesController" mermaidId="n:Ctrl" mermaidBaseStyle="html=1;shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;container=1;dropTarget=0;collapsible=0;recursiveResize=0;outlineConnect=0;portConstraint=eastwest;newEdgeStyle={&quot;edgeStyle&quot;:&quot;sequenceEdgeStyle&quot;,&quot;libavoidRouting&quot;:0,&quot;curved&quot;:0,&quot;rounded&quot;:0};lifelineDashed=0;strokeWidth=2;rounded=1;absoluteArcSize=1;arcSize=6;lifelineColor=light-dark(#9370DB,#cccccc);size=65;lifelineMirror=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="DevicesController" id="CphOxfNwaCEpr62p3XQM-5">
          <mxCell parent="Rrxy6ZhH-SJZ6aFsiDOG-0" style="html=1;shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;container=1;dropTarget=0;collapsible=0;recursiveResize=0;outlineConnect=0;portConstraint=eastwest;newEdgeStyle={&quot;edgeStyle&quot;:&quot;sequenceEdgeStyle&quot;,&quot;libavoidRouting&quot;:0,&quot;curved&quot;:0,&quot;rounded&quot;:0};lifelineDashed=0;strokeWidth=2;rounded=1;absoluteArcSize=1;arcSize=6;lifelineColor=light-dark(#9370DB,#cccccc);size=65;lifelineMirror=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="1612" width="150" x="947" y="10" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="SharingService" mermaidId="n:ShareSvc" mermaidBaseStyle="html=1;shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;container=1;dropTarget=0;collapsible=0;recursiveResize=0;outlineConnect=0;portConstraint=eastwest;newEdgeStyle={&quot;edgeStyle&quot;:&quot;sequenceEdgeStyle&quot;,&quot;libavoidRouting&quot;:0,&quot;curved&quot;:0,&quot;rounded&quot;:0};lifelineDashed=0;strokeWidth=2;rounded=1;absoluteArcSize=1;arcSize=6;lifelineColor=light-dark(#9370DB,#cccccc);size=65;lifelineMirror=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="SharingService" id="CphOxfNwaCEpr62p3XQM-6">
          <mxCell parent="Rrxy6ZhH-SJZ6aFsiDOG-0" style="html=1;shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;container=1;dropTarget=0;collapsible=0;recursiveResize=0;outlineConnect=0;portConstraint=eastwest;newEdgeStyle={&quot;edgeStyle&quot;:&quot;sequenceEdgeStyle&quot;,&quot;libavoidRouting&quot;:0,&quot;curved&quot;:0,&quot;rounded&quot;:0};lifelineDashed=0;strokeWidth=2;rounded=1;absoluteArcSize=1;arcSize=6;lifelineColor=light-dark(#9370DB,#cccccc);size=65;lifelineMirror=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="1612" width="150" x="1372" y="10" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="SharingRepository" mermaidId="n:ShareRepo" mermaidBaseStyle="html=1;shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;container=1;dropTarget=0;collapsible=0;recursiveResize=0;outlineConnect=0;portConstraint=eastwest;newEdgeStyle={&quot;edgeStyle&quot;:&quot;sequenceEdgeStyle&quot;,&quot;libavoidRouting&quot;:0,&quot;curved&quot;:0,&quot;rounded&quot;:0};lifelineDashed=0;strokeWidth=2;rounded=1;absoluteArcSize=1;arcSize=6;lifelineColor=light-dark(#9370DB,#cccccc);size=65;lifelineMirror=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="SharingRepository" id="CphOxfNwaCEpr62p3XQM-7">
          <mxCell parent="Rrxy6ZhH-SJZ6aFsiDOG-0" style="html=1;shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;container=1;dropTarget=0;collapsible=0;recursiveResize=0;outlineConnect=0;portConstraint=eastwest;newEdgeStyle={&quot;edgeStyle&quot;:&quot;sequenceEdgeStyle&quot;,&quot;libavoidRouting&quot;:0,&quot;curved&quot;:0,&quot;rounded&quot;:0};lifelineDashed=0;strokeWidth=2;rounded=1;absoluteArcSize=1;arcSize=6;lifelineColor=light-dark(#9370DB,#cccccc);size=65;lifelineMirror=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="1612" width="150" x="1696" y="10" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="PetRepository" mermaidId="n:PetRepo" mermaidBaseStyle="html=1;shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;container=1;dropTarget=0;collapsible=0;recursiveResize=0;outlineConnect=0;portConstraint=eastwest;newEdgeStyle={&quot;edgeStyle&quot;:&quot;sequenceEdgeStyle&quot;,&quot;libavoidRouting&quot;:0,&quot;curved&quot;:0,&quot;rounded&quot;:0};lifelineDashed=0;strokeWidth=2;rounded=1;absoluteArcSize=1;arcSize=6;lifelineColor=light-dark(#9370DB,#cccccc);size=65;lifelineMirror=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="PetRepository" id="CphOxfNwaCEpr62p3XQM-8">
          <mxCell parent="Rrxy6ZhH-SJZ6aFsiDOG-0" style="html=1;shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;container=1;dropTarget=0;collapsible=0;recursiveResize=0;outlineConnect=0;portConstraint=eastwest;newEdgeStyle={&quot;edgeStyle&quot;:&quot;sequenceEdgeStyle&quot;,&quot;libavoidRouting&quot;:0,&quot;curved&quot;:0,&quot;rounded&quot;:0};lifelineDashed=0;strokeWidth=2;rounded=1;absoluteArcSize=1;arcSize=6;lifelineColor=light-dark(#9370DB,#cccccc);size=65;lifelineMirror=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="1612" width="150" x="1896" y="10" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="OvenbirdService" mermaidId="n:ObSvc" mermaidBaseStyle="html=1;shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;container=1;dropTarget=0;collapsible=0;recursiveResize=0;outlineConnect=0;portConstraint=eastwest;newEdgeStyle={&quot;edgeStyle&quot;:&quot;sequenceEdgeStyle&quot;,&quot;libavoidRouting&quot;:0,&quot;curved&quot;:0,&quot;rounded&quot;:0};lifelineDashed=0;strokeWidth=2;rounded=1;absoluteArcSize=1;arcSize=6;lifelineColor=light-dark(#9370DB,#cccccc);size=65;lifelineMirror=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="OvenbirdService" id="CphOxfNwaCEpr62p3XQM-9">
          <mxCell parent="Rrxy6ZhH-SJZ6aFsiDOG-0" style="html=1;shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;container=1;dropTarget=0;collapsible=0;recursiveResize=0;outlineConnect=0;portConstraint=eastwest;newEdgeStyle={&quot;edgeStyle&quot;:&quot;sequenceEdgeStyle&quot;,&quot;libavoidRouting&quot;:0,&quot;curved&quot;:0,&quot;rounded&quot;:0};lifelineDashed=0;strokeWidth=2;rounded=1;absoluteArcSize=1;arcSize=6;lifelineColor=light-dark(#9370DB,#cccccc);size=65;lifelineMirror=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="1612" width="150" x="2096" y="10" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="@ovenbird/node" mermaidId="n:ObSDK" mermaidBaseStyle="html=1;shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;container=1;dropTarget=0;collapsible=0;recursiveResize=0;outlineConnect=0;portConstraint=eastwest;newEdgeStyle={&quot;edgeStyle&quot;:&quot;sequenceEdgeStyle&quot;,&quot;libavoidRouting&quot;:0,&quot;curved&quot;:0,&quot;rounded&quot;:0};lifelineDashed=0;strokeWidth=2;rounded=1;absoluteArcSize=1;arcSize=6;lifelineColor=light-dark(#9370DB,#cccccc);size=65;lifelineMirror=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="@ovenbird/node" id="CphOxfNwaCEpr62p3XQM-10">
          <mxCell parent="Rrxy6ZhH-SJZ6aFsiDOG-0" style="html=1;shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;container=1;dropTarget=0;collapsible=0;recursiveResize=0;outlineConnect=0;portConstraint=eastwest;newEdgeStyle={&quot;edgeStyle&quot;:&quot;sequenceEdgeStyle&quot;,&quot;libavoidRouting&quot;:0,&quot;curved&quot;:0,&quot;rounded&quot;:0};lifelineDashed=0;strokeWidth=2;rounded=1;absoluteArcSize=1;arcSize=6;lifelineColor=light-dark(#9370DB,#cccccc);size=65;lifelineMirror=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="1612" width="150" x="2341" y="10" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="alt" mermaidId="n:f0" mermaidBaseStyle="html=1;shape=umlFrame;dashed=1;fixDash=1;dashPattern=2 2;strokeWidth=2;pointerEvents=0;dropTarget=0;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontSize=16;align=center;verticalAlign=middle;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);height=20;width=50;" mermaidBaseValue="alt" id="CphOxfNwaCEpr62p3XQM-11">
          <mxCell parent="Rrxy6ZhH-SJZ6aFsiDOG-0" style="html=1;shape=umlFrame;dashed=1;fixDash=1;dashPattern=2 2;strokeWidth=2;pointerEvents=0;dropTarget=0;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontSize=16;align=center;verticalAlign=middle;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);height=20;width=50;" vertex="1">
            <mxGeometry height="1024" width="2363" x="63" y="513" as="geometry" />
          </mxCell>
        </UserObject>
        <mxCell id="CphOxfNwaCEpr62p3XQM-12" parent="CphOxfNwaCEpr62p3XQM-11" style="text;strokeColor=none;fillColor=none;align=center;verticalAlign=middle;whiteSpace=wrap;fontSize=16;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="[Mascota no existe]" vertex="1">
          <mxGeometry height="16" width="2309" x="54" y="2" as="geometry" />
        </mxCell>
        <mxCell id="CphOxfNwaCEpr62p3XQM-13" parent="CphOxfNwaCEpr62p3XQM-11" style="shape=line;dashed=1;fixDash=1;dashPattern=2 2;strokeColor=light-dark(#9370DB,#cccccc);" vertex="1">
          <mxGeometry height="1" width="2363" y="142" as="geometry" />
        </mxCell>
        <mxCell id="CphOxfNwaCEpr62p3XQM-14" parent="CphOxfNwaCEpr62p3XQM-11" style="text;strokeColor=none;fillColor=none;align=center;verticalAlign=middle;whiteSpace=wrap;fontSize=16;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="[Mascota existe]" vertex="1">
          <mxGeometry height="16" width="2363" y="144" as="geometry" />
        </mxCell>
        <UserObject label="alt" mermaidId="n:f1" mermaidBaseStyle="html=1;shape=umlFrame;dashed=1;fixDash=1;dashPattern=2 2;strokeWidth=2;pointerEvents=0;dropTarget=0;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontSize=16;align=center;verticalAlign=middle;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);height=20;width=50;" mermaidBaseValue="alt" id="CphOxfNwaCEpr62p3XQM-15">
          <mxCell parent="Rrxy6ZhH-SJZ6aFsiDOG-0" style="html=1;shape=umlFrame;dashed=1;fixDash=1;dashPattern=2 2;strokeWidth=2;pointerEvents=0;dropTarget=0;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontSize=16;align=center;verticalAlign=middle;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);height=20;width=50;" vertex="1">
            <mxGeometry height="556" width="1708" x="73" y="695" as="geometry" />
          </mxCell>
        </UserObject>
        <mxCell id="CphOxfNwaCEpr62p3XQM-16" parent="CphOxfNwaCEpr62p3XQM-15" style="text;strokeColor=none;fillColor=none;align=center;verticalAlign=middle;whiteSpace=wrap;fontSize=16;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="[currentUser.id == mascota.duenoId]" vertex="1">
          <mxGeometry height="16" width="1654" x="54" y="2" as="geometry" />
        </mxCell>
        <mxCell id="CphOxfNwaCEpr62p3XQM-17" parent="CphOxfNwaCEpr62p3XQM-15" style="shape=line;dashed=1;fixDash=1;dashPattern=2 2;strokeColor=light-dark(#9370DB,#cccccc);" vertex="1">
          <mxGeometry height="1" width="1708" y="126" as="geometry" />
        </mxCell>
        <mxCell id="CphOxfNwaCEpr62p3XQM-18" parent="CphOxfNwaCEpr62p3XQM-15" style="text;strokeColor=none;fillColor=none;align=center;verticalAlign=middle;whiteSpace=wrap;fontSize=16;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="[Usuario no es dueño]" vertex="1">
          <mxGeometry height="16" width="1708" y="128" as="geometry" />
        </mxCell>
        <UserObject label="alt" mermaidId="n:f2" mermaidBaseStyle="html=1;shape=umlFrame;dashed=1;fixDash=1;dashPattern=2 2;strokeWidth=2;pointerEvents=0;dropTarget=0;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontSize=16;align=center;verticalAlign=middle;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);height=20;width=50;" mermaidBaseValue="alt" id="CphOxfNwaCEpr62p3XQM-19">
          <mxCell parent="Rrxy6ZhH-SJZ6aFsiDOG-0" style="html=1;shape=umlFrame;dashed=1;fixDash=1;dashPattern=2 2;strokeWidth=2;pointerEvents=0;dropTarget=0;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontSize=16;align=center;verticalAlign=middle;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);height=20;width=50;" vertex="1">
            <mxGeometry height="288" width="1533" x="83" y="953" as="geometry" />
          </mxCell>
        </UserObject>
        <mxCell id="CphOxfNwaCEpr62p3XQM-20" parent="CphOxfNwaCEpr62p3XQM-19" style="text;strokeColor=none;fillColor=none;align=center;verticalAlign=middle;whiteSpace=wrap;fontSize=16;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="[Sin acceso o revocado o expiraEn &lt;= ahora]" vertex="1">
          <mxGeometry height="16" width="1479" x="54" y="2" as="geometry" />
        </mxCell>
        <mxCell id="CphOxfNwaCEpr62p3XQM-21" parent="CphOxfNwaCEpr62p3XQM-19" style="shape=line;dashed=1;fixDash=1;dashPattern=2 2;strokeColor=light-dark(#9370DB,#cccccc);" vertex="1">
          <mxGeometry height="1" width="1533" y="142" as="geometry" />
        </mxCell>
        <mxCell id="CphOxfNwaCEpr62p3XQM-22" parent="CphOxfNwaCEpr62p3XQM-19" style="text;strokeColor=none;fillColor=none;align=center;verticalAlign=middle;whiteSpace=wrap;fontSize=16;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="[Acceso vigente con rol VIEWER o EDITOR]" vertex="1">
          <mxGeometry height="16" width="1533" y="144" as="geometry" />
        </mxCell>
        <UserObject label="POST /embed-token { petId } + Credencial Auth" mermaidId="e:Client-&gt;Auth#0" mermaidBaseStyle="endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="POST /embed-token { petId } + Credencial Auth" id="CphOxfNwaCEpr62p3XQM-23">
          <mxCell edge="1" parent="Rrxy6ZhH-SJZ6aFsiDOG-0" source="CphOxfNwaCEpr62p3XQM-2" style="endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="CphOxfNwaCEpr62p3XQM-3">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="288" y="121" />
              </Array>
              <mxPoint x="93" y="121" as="sourcePoint" />
              <mxPoint x="484" y="121" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="CphOxfNwaCEpr62p3XQM-24" parent="Rrxy6ZhH-SJZ6aFsiDOG-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="1" vertex="1">
          <mxGeometry height="20" width="20" x="83" y="111" as="geometry" />
        </mxCell>
        <UserObject label="" mermaidId="e:Auth-&gt;Auth#0" mermaidBaseStyle="edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=1;endArrow=block;endSize=9;verticalAlign=bottom;align=center;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="" id="CphOxfNwaCEpr62p3XQM-25">
          <mxCell edge="1" parent="Rrxy6ZhH-SJZ6aFsiDOG-0" source="CphOxfNwaCEpr62p3XQM-3" style="edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=1;endArrow=block;endSize=9;verticalAlign=bottom;align=center;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="CphOxfNwaCEpr62p3XQM-3">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="519" y="167" />
                <mxPoint x="523" y="179" />
                <mxPoint x="519" y="191" />
              </Array>
              <mxPoint x="484" y="167" as="sourcePoint" />
              <mxPoint x="484" y="191" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="CphOxfNwaCEpr62p3XQM-26" parent="Rrxy6ZhH-SJZ6aFsiDOG-0" style="text;html=1;strokeColor=none;fillColor=none;align=center;verticalAlign=middle;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;fontColor=light-dark(#333333,#cccccc);" value="Verifica identidad y adjunta currentUser" vertex="1">
          <mxGeometry height="18" width="200" x="384" y="141" as="geometry" />
        </mxCell>
        <mxCell id="CphOxfNwaCEpr62p3XQM-27" parent="Rrxy6ZhH-SJZ6aFsiDOG-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="2" vertex="1">
          <mxGeometry height="20" width="20" x="474" y="157" as="geometry" />
        </mxCell>
        <UserObject label="Pasa request al handler" mermaidId="e:Auth-&gt;Pipe#0" mermaidBaseStyle="endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="Pasa request al handler" id="CphOxfNwaCEpr62p3XQM-28">
          <mxCell edge="1" parent="Rrxy6ZhH-SJZ6aFsiDOG-0" source="CphOxfNwaCEpr62p3XQM-3" style="endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="CphOxfNwaCEpr62p3XQM-4">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="594" y="243" />
              </Array>
              <mxPoint x="484" y="243" as="sourcePoint" />
              <mxPoint x="705" y="243" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="CphOxfNwaCEpr62p3XQM-29" parent="Rrxy6ZhH-SJZ6aFsiDOG-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="3" vertex="1">
          <mxGeometry height="20" width="20" x="474" y="233" as="geometry" />
        </mxCell>
        <UserObject label="" mermaidId="e:Pipe-&gt;Pipe#0" mermaidBaseStyle="edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=1;endArrow=block;endSize=9;verticalAlign=bottom;align=center;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="" id="CphOxfNwaCEpr62p3XQM-30">
          <mxCell edge="1" parent="Rrxy6ZhH-SJZ6aFsiDOG-0" source="CphOxfNwaCEpr62p3XQM-4" style="edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=1;endArrow=block;endSize=9;verticalAlign=bottom;align=center;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="CphOxfNwaCEpr62p3XQM-4">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="740" y="289" />
                <mxPoint x="744" y="301" />
                <mxPoint x="740" y="313" />
              </Array>
              <mxPoint x="705" y="289" as="sourcePoint" />
              <mxPoint x="705" y="313" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="CphOxfNwaCEpr62p3XQM-31" parent="Rrxy6ZhH-SJZ6aFsiDOG-0" style="text;html=1;strokeColor=none;fillColor=none;align=center;verticalAlign=middle;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;fontColor=light-dark(#333333,#cccccc);" value="Valida estructura de EmbedTokenRequestDTO" vertex="1">
          <mxGeometry height="18" width="200" x="605" y="263" as="geometry" />
        </mxCell>
        <mxCell id="CphOxfNwaCEpr62p3XQM-32" parent="Rrxy6ZhH-SJZ6aFsiDOG-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="4" vertex="1">
          <mxGeometry height="20" width="20" x="695" y="279" as="geometry" />
        </mxCell>
        <UserObject label="createEmbedToken(dto, currentUser)" mermaidId="e:Pipe-&gt;Ctrl#0" mermaidBaseStyle="endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="createEmbedToken(dto, currentUser)" id="CphOxfNwaCEpr62p3XQM-33">
          <mxCell edge="1" parent="Rrxy6ZhH-SJZ6aFsiDOG-0" source="CphOxfNwaCEpr62p3XQM-4" style="endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="CphOxfNwaCEpr62p3XQM-5">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="864" y="365" />
              </Array>
              <mxPoint x="705" y="365" as="sourcePoint" />
              <mxPoint x="1022" y="365" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="CphOxfNwaCEpr62p3XQM-34" parent="Rrxy6ZhH-SJZ6aFsiDOG-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="5" vertex="1">
          <mxGeometry height="20" width="20" x="695" y="355" as="geometry" />
        </mxCell>
        <UserObject label="resolveAuthorizedDevices(currentUser.id, dto.petId)" mermaidId="e:Ctrl-&gt;ShareSvc#0" mermaidBaseStyle="endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="resolveAuthorizedDevices(currentUser.id, dto.petId)" id="CphOxfNwaCEpr62p3XQM-35">
          <mxCell edge="1" parent="Rrxy6ZhH-SJZ6aFsiDOG-0" source="CphOxfNwaCEpr62p3XQM-5" style="endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="CphOxfNwaCEpr62p3XQM-6">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="1235" y="411" />
              </Array>
              <mxPoint x="1022" y="411" as="sourcePoint" />
              <mxPoint x="1447" y="411" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="CphOxfNwaCEpr62p3XQM-36" parent="Rrxy6ZhH-SJZ6aFsiDOG-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="6" vertex="1">
          <mxGeometry height="20" width="20" x="1012" y="401" as="geometry" />
        </mxCell>
        <UserObject label="findById(petId)" mermaidId="e:ShareSvc-&gt;PetRepo#0" mermaidBaseStyle="endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="findById(petId)" id="CphOxfNwaCEpr62p3XQM-37">
          <mxCell edge="1" parent="Rrxy6ZhH-SJZ6aFsiDOG-0" source="CphOxfNwaCEpr62p3XQM-6" style="endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="CphOxfNwaCEpr62p3XQM-8">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="1709" y="457" />
              </Array>
              <mxPoint x="1447" y="457" as="sourcePoint" />
              <mxPoint x="1971" y="457" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="CphOxfNwaCEpr62p3XQM-38" parent="Rrxy6ZhH-SJZ6aFsiDOG-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="7" vertex="1">
          <mxGeometry height="20" width="20" x="1437" y="447" as="geometry" />
        </mxCell>
        <UserObject label="Mascota (o null)" mermaidId="e:PetRepo-&gt;ShareSvc#0" mermaidBaseStyle="dashed=1;fixDash=1;dashPattern=3 3;endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="Mascota (o null)" id="CphOxfNwaCEpr62p3XQM-39">
          <mxCell edge="1" parent="Rrxy6ZhH-SJZ6aFsiDOG-0" source="CphOxfNwaCEpr62p3XQM-8" style="dashed=1;fixDash=1;dashPattern=3 3;endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="CphOxfNwaCEpr62p3XQM-6">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="1709" y="503" />
              </Array>
              <mxPoint x="1971" y="503" as="sourcePoint" />
              <mxPoint x="1447" y="503" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="CphOxfNwaCEpr62p3XQM-40" parent="Rrxy6ZhH-SJZ6aFsiDOG-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="8" vertex="1">
          <mxGeometry height="20" width="20" x="1961" y="493" as="geometry" />
        </mxCell>
        <UserObject label="lanza NotFoundException (404)" mermaidId="e:ShareSvc-&gt;Ctrl#0" mermaidBaseStyle="dashed=1;fixDash=1;dashPattern=3 3;endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="lanza NotFoundException (404)" id="CphOxfNwaCEpr62p3XQM-41">
          <mxCell edge="1" parent="Rrxy6ZhH-SJZ6aFsiDOG-0" source="CphOxfNwaCEpr62p3XQM-6" style="dashed=1;fixDash=1;dashPattern=3 3;endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="CphOxfNwaCEpr62p3XQM-5">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="1235" y="594" />
              </Array>
              <mxPoint x="1447" y="594" as="sourcePoint" />
              <mxPoint x="1022" y="594" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="CphOxfNwaCEpr62p3XQM-42" parent="Rrxy6ZhH-SJZ6aFsiDOG-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="9" vertex="1">
          <mxGeometry height="20" width="20" x="1437" y="584" as="geometry" />
        </mxCell>
        <UserObject label="404 Not Found (formato error coherente)" mermaidId="e:Ctrl-&gt;Client#0" mermaidBaseStyle="dashed=1;fixDash=1;dashPattern=3 3;endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="404 Not Found (formato error coherente)" id="CphOxfNwaCEpr62p3XQM-43">
          <mxCell edge="1" parent="Rrxy6ZhH-SJZ6aFsiDOG-0" source="CphOxfNwaCEpr62p3XQM-5" style="dashed=1;fixDash=1;dashPattern=3 3;endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="CphOxfNwaCEpr62p3XQM-2">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="558" y="640" />
              </Array>
              <mxPoint x="1022" y="640" as="sourcePoint" />
              <mxPoint x="93" y="640" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="CphOxfNwaCEpr62p3XQM-44" parent="Rrxy6ZhH-SJZ6aFsiDOG-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="10" vertex="1">
          <mxGeometry height="20" width="20" x="1012" y="630" as="geometry" />
        </mxCell>
        <UserObject label="" mermaidId="e:ShareSvc-&gt;ShareSvc#0" mermaidBaseStyle="edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=1;endArrow=block;endSize=9;verticalAlign=bottom;align=center;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="" id="CphOxfNwaCEpr62p3XQM-45">
          <mxCell edge="1" parent="Rrxy6ZhH-SJZ6aFsiDOG-0" source="CphOxfNwaCEpr62p3XQM-6" style="edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=1;endArrow=block;endSize=9;verticalAlign=bottom;align=center;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="CphOxfNwaCEpr62p3XQM-6">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="1482" y="776" />
                <mxPoint x="1486" y="788" />
                <mxPoint x="1482" y="800" />
              </Array>
              <mxPoint x="1447" y="776" as="sourcePoint" />
              <mxPoint x="1447" y="800" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="CphOxfNwaCEpr62p3XQM-46" parent="Rrxy6ZhH-SJZ6aFsiDOG-0" style="text;html=1;strokeColor=none;fillColor=none;align=center;verticalAlign=middle;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;fontColor=light-dark(#333333,#cccccc);" value="Autorizado como OWNER" vertex="1">
          <mxGeometry height="18" width="200" x="1347" y="750" as="geometry" />
        </mxCell>
        <mxCell id="CphOxfNwaCEpr62p3XQM-47" parent="Rrxy6ZhH-SJZ6aFsiDOG-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="11" vertex="1">
          <mxGeometry height="20" width="20" x="1437" y="766" as="geometry" />
        </mxCell>
        <UserObject label="findActiveShare(petId, currentUser.id)" mermaidId="e:ShareSvc-&gt;ShareRepo#0" mermaidBaseStyle="endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="findActiveShare(petId, currentUser.id)" id="CphOxfNwaCEpr62p3XQM-48">
          <mxCell edge="1" parent="Rrxy6ZhH-SJZ6aFsiDOG-0" source="CphOxfNwaCEpr62p3XQM-6" style="endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="CphOxfNwaCEpr62p3XQM-7">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="1609" y="897" />
              </Array>
              <mxPoint x="1447" y="897" as="sourcePoint" />
              <mxPoint x="1771" y="897" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="CphOxfNwaCEpr62p3XQM-49" parent="Rrxy6ZhH-SJZ6aFsiDOG-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="12" vertex="1">
          <mxGeometry height="20" width="20" x="1437" y="887" as="geometry" />
        </mxCell>
        <UserObject label="AccesoCompartido (o null)" mermaidId="e:ShareRepo-&gt;ShareSvc#0" mermaidBaseStyle="dashed=1;fixDash=1;dashPattern=3 3;endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="AccesoCompartido (o null)" id="CphOxfNwaCEpr62p3XQM-50">
          <mxCell edge="1" parent="Rrxy6ZhH-SJZ6aFsiDOG-0" source="CphOxfNwaCEpr62p3XQM-7" style="dashed=1;fixDash=1;dashPattern=3 3;endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="CphOxfNwaCEpr62p3XQM-6">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="1609" y="943" />
              </Array>
              <mxPoint x="1771" y="943" as="sourcePoint" />
              <mxPoint x="1447" y="943" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="CphOxfNwaCEpr62p3XQM-51" parent="Rrxy6ZhH-SJZ6aFsiDOG-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="13" vertex="1">
          <mxGeometry height="20" width="20" x="1761" y="933" as="geometry" />
        </mxCell>
        <UserObject label="lanza ForbiddenException (403)" mermaidId="e:ShareSvc-&gt;Ctrl#1" mermaidBaseStyle="dashed=1;fixDash=1;dashPattern=3 3;endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="lanza ForbiddenException (403)" id="CphOxfNwaCEpr62p3XQM-52">
          <mxCell edge="1" parent="Rrxy6ZhH-SJZ6aFsiDOG-0" source="CphOxfNwaCEpr62p3XQM-6" style="dashed=1;fixDash=1;dashPattern=3 3;endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="CphOxfNwaCEpr62p3XQM-5">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="1235" y="1034" />
              </Array>
              <mxPoint x="1447" y="1034" as="sourcePoint" />
              <mxPoint x="1022" y="1034" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="CphOxfNwaCEpr62p3XQM-53" parent="Rrxy6ZhH-SJZ6aFsiDOG-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="14" vertex="1">
          <mxGeometry height="20" width="20" x="1437" y="1024" as="geometry" />
        </mxCell>
        <UserObject label="403 Forbidden" mermaidId="e:Ctrl-&gt;Client#1" mermaidBaseStyle="dashed=1;fixDash=1;dashPattern=3 3;endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="403 Forbidden" id="CphOxfNwaCEpr62p3XQM-54">
          <mxCell edge="1" parent="Rrxy6ZhH-SJZ6aFsiDOG-0" source="CphOxfNwaCEpr62p3XQM-5" style="dashed=1;fixDash=1;dashPattern=3 3;endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="CphOxfNwaCEpr62p3XQM-2">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="558" y="1080" />
              </Array>
              <mxPoint x="1022" y="1080" as="sourcePoint" />
              <mxPoint x="93" y="1080" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="CphOxfNwaCEpr62p3XQM-55" parent="Rrxy6ZhH-SJZ6aFsiDOG-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="15" vertex="1">
          <mxGeometry height="20" width="20" x="1012" y="1070" as="geometry" />
        </mxCell>
        <UserObject label="" mermaidId="e:ShareSvc-&gt;ShareSvc#1" mermaidBaseStyle="edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=1;endArrow=block;endSize=9;verticalAlign=bottom;align=center;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="" id="CphOxfNwaCEpr62p3XQM-56">
          <mxCell edge="1" parent="Rrxy6ZhH-SJZ6aFsiDOG-0" source="CphOxfNwaCEpr62p3XQM-6" style="edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=1;endArrow=block;endSize=9;verticalAlign=bottom;align=center;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="CphOxfNwaCEpr62p3XQM-6">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="1482" y="1171" />
                <mxPoint x="1486" y="1183" />
                <mxPoint x="1482" y="1195" />
              </Array>
              <mxPoint x="1447" y="1171" as="sourcePoint" />
              <mxPoint x="1447" y="1195" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="CphOxfNwaCEpr62p3XQM-57" parent="Rrxy6ZhH-SJZ6aFsiDOG-0" style="text;html=1;strokeColor=none;fillColor=none;align=center;verticalAlign=middle;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;fontColor=light-dark(#333333,#cccccc);" value="Verifica que el rol habilite VER_UBICACION" vertex="1">
          <mxGeometry height="18" width="200" x="1347" y="1145" as="geometry" />
        </mxCell>
        <mxCell id="CphOxfNwaCEpr62p3XQM-58" parent="Rrxy6ZhH-SJZ6aFsiDOG-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="16" vertex="1">
          <mxGeometry height="20" width="20" x="1437" y="1161" as="geometry" />
        </mxCell>
        <UserObject label="Lista de dispositivos autorizados" mermaidId="e:ShareSvc-&gt;Ctrl#2" mermaidBaseStyle="dashed=1;fixDash=1;dashPattern=3 3;endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="Lista de dispositivos autorizados" id="CphOxfNwaCEpr62p3XQM-59">
          <mxCell edge="1" parent="Rrxy6ZhH-SJZ6aFsiDOG-0" source="CphOxfNwaCEpr62p3XQM-6" style="dashed=1;fixDash=1;dashPattern=3 3;endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="CphOxfNwaCEpr62p3XQM-5">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="1235" y="1297" />
              </Array>
              <mxPoint x="1447" y="1297" as="sourcePoint" />
              <mxPoint x="1022" y="1297" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="CphOxfNwaCEpr62p3XQM-60" parent="Rrxy6ZhH-SJZ6aFsiDOG-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="17" vertex="1">
          <mxGeometry height="20" width="20" x="1437" y="1287" as="geometry" />
        </mxCell>
        <UserObject label="createEmbedTokenForDevices(devicesIds)" mermaidId="e:Ctrl-&gt;ObSvc#0" mermaidBaseStyle="endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="createEmbedTokenForDevices(devicesIds)" id="CphOxfNwaCEpr62p3XQM-61">
          <mxCell edge="1" parent="Rrxy6ZhH-SJZ6aFsiDOG-0" source="CphOxfNwaCEpr62p3XQM-5" style="endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="CphOxfNwaCEpr62p3XQM-9">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="1597" y="1343" />
              </Array>
              <mxPoint x="1022" y="1343" as="sourcePoint" />
              <mxPoint x="2171" y="1343" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="CphOxfNwaCEpr62p3XQM-62" parent="Rrxy6ZhH-SJZ6aFsiDOG-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="18" vertex="1">
          <mxGeometry height="20" width="20" x="1012" y="1333" as="geometry" />
        </mxCell>
        <UserObject label="ob.embed.createToken(...)" mermaidId="e:ObSvc-&gt;ObSDK#0" mermaidBaseStyle="endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="ob.embed.createToken(...)" id="CphOxfNwaCEpr62p3XQM-63">
          <mxCell edge="1" parent="Rrxy6ZhH-SJZ6aFsiDOG-0" source="CphOxfNwaCEpr62p3XQM-9" style="endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="CphOxfNwaCEpr62p3XQM-10">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="2294" y="1389" />
              </Array>
              <mxPoint x="2171" y="1389" as="sourcePoint" />
              <mxPoint x="2416" y="1389" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="CphOxfNwaCEpr62p3XQM-64" parent="Rrxy6ZhH-SJZ6aFsiDOG-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="19" vertex="1">
          <mxGeometry height="20" width="20" x="2161" y="1379" as="geometry" />
        </mxCell>
        <UserObject label="{ token, expiresAt }" mermaidId="e:ObSDK-&gt;ObSvc#0" mermaidBaseStyle="dashed=1;fixDash=1;dashPattern=3 3;endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="{ token, expiresAt }" id="CphOxfNwaCEpr62p3XQM-65">
          <mxCell edge="1" parent="Rrxy6ZhH-SJZ6aFsiDOG-0" source="CphOxfNwaCEpr62p3XQM-10" style="dashed=1;fixDash=1;dashPattern=3 3;endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="CphOxfNwaCEpr62p3XQM-9">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="2294" y="1435" />
              </Array>
              <mxPoint x="2416" y="1435" as="sourcePoint" />
              <mxPoint x="2171" y="1435" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="CphOxfNwaCEpr62p3XQM-66" parent="Rrxy6ZhH-SJZ6aFsiDOG-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="20" vertex="1">
          <mxGeometry height="20" width="20" x="2406" y="1425" as="geometry" />
        </mxCell>
        <UserObject label="EmbedTokenDto" mermaidId="e:ObSvc-&gt;Ctrl#0" mermaidBaseStyle="dashed=1;fixDash=1;dashPattern=3 3;endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="EmbedTokenDto" id="CphOxfNwaCEpr62p3XQM-67">
          <mxCell edge="1" parent="Rrxy6ZhH-SJZ6aFsiDOG-0" source="CphOxfNwaCEpr62p3XQM-9" style="dashed=1;fixDash=1;dashPattern=3 3;endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="CphOxfNwaCEpr62p3XQM-5">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="1597" y="1481" />
              </Array>
              <mxPoint x="2171" y="1481" as="sourcePoint" />
              <mxPoint x="1022" y="1481" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="CphOxfNwaCEpr62p3XQM-68" parent="Rrxy6ZhH-SJZ6aFsiDOG-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="21" vertex="1">
          <mxGeometry height="20" width="20" x="2161" y="1471" as="geometry" />
        </mxCell>
        <UserObject label="200 OK { token, expiresAt }" mermaidId="e:Ctrl-&gt;Client#2" mermaidBaseStyle="dashed=1;fixDash=1;dashPattern=3 3;endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="200 OK { token, expiresAt }" id="CphOxfNwaCEpr62p3XQM-69">
          <mxCell edge="1" parent="Rrxy6ZhH-SJZ6aFsiDOG-0" source="CphOxfNwaCEpr62p3XQM-5" style="dashed=1;fixDash=1;dashPattern=3 3;endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="CphOxfNwaCEpr62p3XQM-2">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="558" y="1527" />
              </Array>
              <mxPoint x="1022" y="1527" as="sourcePoint" />
              <mxPoint x="93" y="1527" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="CphOxfNwaCEpr62p3XQM-70" parent="Rrxy6ZhH-SJZ6aFsiDOG-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="22" vertex="1">
          <mxGeometry height="20" width="20" x="1012" y="1517" as="geometry" />
        </mxCell>
      </root>
    </mxGraphModel>
  </diagram>
</mxfile>

```

## 3. Secuencia interna: Dueño otorga o actualiza un Acceso Compartido

```drawio
<mxfile>
  <diagram id="YUR6Wp54S6eQ7h2A455j" name="Página-1">
    <mxGraphModel dx="2" dy="1" grid="0" gridSize="10" guides="1" tooltips="0" connect="0" arrows="0" fold="0" page="0" pageScale="1" pageWidth="827" pageHeight="1169" math="0" shadow="0">
      <root>
        <mxCell id="-2RRnZNW8ZGzTKJsOXs2-0" />
        <mxCell id="-2RRnZNW8ZGzTKJsOXs2-1" parent="-2RRnZNW8ZGzTKJsOXs2-0" />
        <UserObject label="" mermaidData="{&#xa;  &quot;data&quot;: &quot;sequenceDiagram\n    autonumber\n    participant Client as Cliente HTTP (Next.js)\n    participant Auth as AuthGuard\n    participant Pipe as ValidationPipe &amp; DTO\n    participant Ctrl as SharingController\n    participant ShareSvc as SharingService\n    participant PetRepo as PetRepository\n    participant ShareRepo as SharingRepository\n\n    Client-&gt;&gt;Auth: PUT /pets/:petId/shares + Credencial Auth\n    Auth-&gt;&gt;Pipe: Valida SharePetDTO { targetUserId, role, expiresAt }\n    Pipe-&gt;&gt;Ctrl: upsertShare(petId, dto, currentUser)\n    Ctrl-&gt;&gt;ShareSvc: sharePet(petId, currentUser.id, dto)\n    ShareSvc-&gt;&gt;PetRepo: findById(petId)\n    PetRepo--&gt;&gt;ShareSvc: Mascota\n\n    alt No existe mascota\n        ShareSvc--&gt;&gt;Ctrl: NotFoundException (404)\n    else currentUser.id != mascota.duenoId\n        ShareSvc--&gt;&gt;Ctrl: ForbiddenException (403)\n    else Es dueño y datos válidos\n        ShareSvc-&gt;&gt;ShareSvc: Valida rol y vigencia temporal (expiresAt &gt; ahora si aplica)\n        ShareSvc-&gt;&gt;ShareRepo: saveShare({ mascotaId, usuarioId: dto.targetUserId, rol: dto.role, expiraEn: dto.expiresAt, revocado: false })\n        ShareRepo--&gt;&gt;ShareSvc: AccesoCompartido persistido\n        ShareSvc--&gt;&gt;Ctrl: ShareResponseDto\n        Ctrl--&gt;&gt;Client: 200 OK ShareResponseDto\n    end&quot;,&#xa;  &quot;config&quot;: null&#xa;}" id="t9UuL3YanKrGROUbNPXG-0">
          <mxCell connectable="0" parent="-2RRnZNW8ZGzTKJsOXs2-1" style="group;transparentBounds=1;editIcon=1;lockedGroup=0;groupPadding=10;" vertex="1">
            <mxGeometry as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="Cliente HTTP (Next.js)" mermaidId="n:Client" mermaidBaseStyle="html=1;shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;container=1;dropTarget=0;collapsible=0;recursiveResize=0;outlineConnect=0;portConstraint=eastwest;newEdgeStyle={&quot;edgeStyle&quot;:&quot;sequenceEdgeStyle&quot;,&quot;libavoidRouting&quot;:0,&quot;curved&quot;:0,&quot;rounded&quot;:0};lifelineDashed=0;strokeWidth=2;rounded=1;absoluteArcSize=1;arcSize=6;lifelineColor=light-dark(#9370DB,#cccccc);size=65;lifelineMirror=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="Cliente HTTP (Next.js)" id="-2RRnZNW8ZGzTKJsOXs2-2">
          <mxCell parent="t9UuL3YanKrGROUbNPXG-0" style="html=1;shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;container=1;dropTarget=0;collapsible=0;recursiveResize=0;outlineConnect=0;portConstraint=eastwest;newEdgeStyle={&quot;edgeStyle&quot;:&quot;sequenceEdgeStyle&quot;,&quot;libavoidRouting&quot;:0,&quot;curved&quot;:0,&quot;rounded&quot;:0};lifelineDashed=0;strokeWidth=2;rounded=1;absoluteArcSize=1;arcSize=6;lifelineColor=light-dark(#9370DB,#cccccc);size=65;lifelineMirror=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="923" width="166" x="10" y="10" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="AuthGuard" mermaidId="n:Auth" mermaidBaseStyle="html=1;shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;container=1;dropTarget=0;collapsible=0;recursiveResize=0;outlineConnect=0;portConstraint=eastwest;newEdgeStyle={&quot;edgeStyle&quot;:&quot;sequenceEdgeStyle&quot;,&quot;libavoidRouting&quot;:0,&quot;curved&quot;:0,&quot;rounded&quot;:0};lifelineDashed=0;strokeWidth=2;rounded=1;absoluteArcSize=1;arcSize=6;lifelineColor=light-dark(#9370DB,#cccccc);size=65;lifelineMirror=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="AuthGuard" id="-2RRnZNW8ZGzTKJsOXs2-3">
          <mxCell parent="t9UuL3YanKrGROUbNPXG-0" style="html=1;shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;container=1;dropTarget=0;collapsible=0;recursiveResize=0;outlineConnect=0;portConstraint=eastwest;newEdgeStyle={&quot;edgeStyle&quot;:&quot;sequenceEdgeStyle&quot;,&quot;libavoidRouting&quot;:0,&quot;curved&quot;:0,&quot;rounded&quot;:0};lifelineDashed=0;strokeWidth=2;rounded=1;absoluteArcSize=1;arcSize=6;lifelineColor=light-dark(#9370DB,#cccccc);size=65;lifelineMirror=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="923" width="150" x="377" y="10" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="ValidationPipe &amp; DTO" mermaidId="n:Pipe" mermaidBaseStyle="html=1;shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;container=1;dropTarget=0;collapsible=0;recursiveResize=0;outlineConnect=0;portConstraint=eastwest;newEdgeStyle={&quot;edgeStyle&quot;:&quot;sequenceEdgeStyle&quot;,&quot;libavoidRouting&quot;:0,&quot;curved&quot;:0,&quot;rounded&quot;:0};lifelineDashed=0;strokeWidth=2;rounded=1;absoluteArcSize=1;arcSize=6;lifelineColor=light-dark(#9370DB,#cccccc);size=65;lifelineMirror=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="ValidationPipe &amp; DTO" id="-2RRnZNW8ZGzTKJsOXs2-4">
          <mxCell parent="t9UuL3YanKrGROUbNPXG-0" style="html=1;shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;container=1;dropTarget=0;collapsible=0;recursiveResize=0;outlineConnect=0;portConstraint=eastwest;newEdgeStyle={&quot;edgeStyle&quot;:&quot;sequenceEdgeStyle&quot;,&quot;libavoidRouting&quot;:0,&quot;curved&quot;:0,&quot;rounded&quot;:0};lifelineDashed=0;strokeWidth=2;rounded=1;absoluteArcSize=1;arcSize=6;lifelineColor=light-dark(#9370DB,#cccccc);size=65;lifelineMirror=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="923" width="156" x="796" y="10" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="SharingController" mermaidId="n:Ctrl" mermaidBaseStyle="html=1;shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;container=1;dropTarget=0;collapsible=0;recursiveResize=0;outlineConnect=0;portConstraint=eastwest;newEdgeStyle={&quot;edgeStyle&quot;:&quot;sequenceEdgeStyle&quot;,&quot;libavoidRouting&quot;:0,&quot;curved&quot;:0,&quot;rounded&quot;:0};lifelineDashed=0;strokeWidth=2;rounded=1;absoluteArcSize=1;arcSize=6;lifelineColor=light-dark(#9370DB,#cccccc);size=65;lifelineMirror=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="SharingController" id="-2RRnZNW8ZGzTKJsOXs2-5">
          <mxCell parent="t9UuL3YanKrGROUbNPXG-0" style="html=1;shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;container=1;dropTarget=0;collapsible=0;recursiveResize=0;outlineConnect=0;portConstraint=eastwest;newEdgeStyle={&quot;edgeStyle&quot;:&quot;sequenceEdgeStyle&quot;,&quot;libavoidRouting&quot;:0,&quot;curved&quot;:0,&quot;rounded&quot;:0};lifelineDashed=0;strokeWidth=2;rounded=1;absoluteArcSize=1;arcSize=6;lifelineColor=light-dark(#9370DB,#cccccc);size=65;lifelineMirror=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="923" width="150" x="1113" y="10" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="SharingService" mermaidId="n:ShareSvc" mermaidBaseStyle="html=1;shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;container=1;dropTarget=0;collapsible=0;recursiveResize=0;outlineConnect=0;portConstraint=eastwest;newEdgeStyle={&quot;edgeStyle&quot;:&quot;sequenceEdgeStyle&quot;,&quot;libavoidRouting&quot;:0,&quot;curved&quot;:0,&quot;rounded&quot;:0};lifelineDashed=0;strokeWidth=2;rounded=1;absoluteArcSize=1;arcSize=6;lifelineColor=light-dark(#9370DB,#cccccc);size=65;lifelineMirror=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="SharingService" id="-2RRnZNW8ZGzTKJsOXs2-6">
          <mxCell parent="t9UuL3YanKrGROUbNPXG-0" style="html=1;shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;container=1;dropTarget=0;collapsible=0;recursiveResize=0;outlineConnect=0;portConstraint=eastwest;newEdgeStyle={&quot;edgeStyle&quot;:&quot;sequenceEdgeStyle&quot;,&quot;libavoidRouting&quot;:0,&quot;curved&quot;:0,&quot;rounded&quot;:0};lifelineDashed=0;strokeWidth=2;rounded=1;absoluteArcSize=1;arcSize=6;lifelineColor=light-dark(#9370DB,#cccccc);size=65;lifelineMirror=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="923" width="150" x="1421" y="10" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="PetRepository" mermaidId="n:PetRepo" mermaidBaseStyle="html=1;shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;container=1;dropTarget=0;collapsible=0;recursiveResize=0;outlineConnect=0;portConstraint=eastwest;newEdgeStyle={&quot;edgeStyle&quot;:&quot;sequenceEdgeStyle&quot;,&quot;libavoidRouting&quot;:0,&quot;curved&quot;:0,&quot;rounded&quot;:0};lifelineDashed=0;strokeWidth=2;rounded=1;absoluteArcSize=1;arcSize=6;lifelineColor=light-dark(#9370DB,#cccccc);size=65;lifelineMirror=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="PetRepository" id="-2RRnZNW8ZGzTKJsOXs2-7">
          <mxCell parent="t9UuL3YanKrGROUbNPXG-0" style="html=1;shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;container=1;dropTarget=0;collapsible=0;recursiveResize=0;outlineConnect=0;portConstraint=eastwest;newEdgeStyle={&quot;edgeStyle&quot;:&quot;sequenceEdgeStyle&quot;,&quot;libavoidRouting&quot;:0,&quot;curved&quot;:0,&quot;rounded&quot;:0};lifelineDashed=0;strokeWidth=2;rounded=1;absoluteArcSize=1;arcSize=6;lifelineColor=light-dark(#9370DB,#cccccc);size=65;lifelineMirror=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="923" width="150" x="1838" y="10" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="SharingRepository" mermaidId="n:ShareRepo" mermaidBaseStyle="html=1;shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;container=1;dropTarget=0;collapsible=0;recursiveResize=0;outlineConnect=0;portConstraint=eastwest;newEdgeStyle={&quot;edgeStyle&quot;:&quot;sequenceEdgeStyle&quot;,&quot;libavoidRouting&quot;:0,&quot;curved&quot;:0,&quot;rounded&quot;:0};lifelineDashed=0;strokeWidth=2;rounded=1;absoluteArcSize=1;arcSize=6;lifelineColor=light-dark(#9370DB,#cccccc);size=65;lifelineMirror=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" mermaidBaseValue="SharingRepository" id="-2RRnZNW8ZGzTKJsOXs2-8">
          <mxCell parent="t9UuL3YanKrGROUbNPXG-0" style="html=1;shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;container=1;dropTarget=0;collapsible=0;recursiveResize=0;outlineConnect=0;portConstraint=eastwest;newEdgeStyle={&quot;edgeStyle&quot;:&quot;sequenceEdgeStyle&quot;,&quot;libavoidRouting&quot;:0,&quot;curved&quot;:0,&quot;rounded&quot;:0};lifelineDashed=0;strokeWidth=2;rounded=1;absoluteArcSize=1;arcSize=6;lifelineColor=light-dark(#9370DB,#cccccc);size=65;lifelineMirror=1;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;" vertex="1">
            <mxGeometry height="923" width="150" x="2255" y="10" as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="alt" mermaidId="n:f0" mermaidBaseStyle="html=1;shape=umlFrame;dashed=1;fixDash=1;dashPattern=2 2;strokeWidth=2;pointerEvents=0;dropTarget=0;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontSize=16;align=center;verticalAlign=middle;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);height=20;width=50;" mermaidBaseValue="alt" id="-2RRnZNW8ZGzTKJsOXs2-9">
          <mxCell parent="t9UuL3YanKrGROUbNPXG-0" style="html=1;shape=umlFrame;dashed=1;fixDash=1;dashPattern=2 2;strokeWidth=2;pointerEvents=0;dropTarget=0;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontSize=16;align=center;verticalAlign=middle;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);height=20;width=50;" vertex="1">
            <mxGeometry height="487" width="2257" x="83" y="361" as="geometry" />
          </mxCell>
        </UserObject>
        <mxCell id="-2RRnZNW8ZGzTKJsOXs2-10" parent="-2RRnZNW8ZGzTKJsOXs2-9" style="text;strokeColor=none;fillColor=none;align=center;verticalAlign=middle;whiteSpace=wrap;fontSize=16;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="[No existe mascota]" vertex="1">
          <mxGeometry height="16" width="2203" x="54" y="2" as="geometry" />
        </mxCell>
        <mxCell id="-2RRnZNW8ZGzTKJsOXs2-11" parent="-2RRnZNW8ZGzTKJsOXs2-9" style="shape=line;dashed=1;fixDash=1;dashPattern=2 2;strokeColor=light-dark(#9370DB,#cccccc);" vertex="1">
          <mxGeometry height="1" width="2257" y="96" as="geometry" />
        </mxCell>
        <mxCell id="-2RRnZNW8ZGzTKJsOXs2-12" parent="-2RRnZNW8ZGzTKJsOXs2-9" style="text;strokeColor=none;fillColor=none;align=center;verticalAlign=middle;whiteSpace=wrap;fontSize=16;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="[currentUser.id != mascota.duenoId]" vertex="1">
          <mxGeometry height="16" width="2257" y="98" as="geometry" />
        </mxCell>
        <mxCell id="-2RRnZNW8ZGzTKJsOXs2-13" parent="-2RRnZNW8ZGzTKJsOXs2-9" style="shape=line;dashed=1;fixDash=1;dashPattern=2 2;strokeColor=light-dark(#9370DB,#cccccc);" vertex="1">
          <mxGeometry height="1" width="2257" y="187" as="geometry" />
        </mxCell>
        <mxCell id="-2RRnZNW8ZGzTKJsOXs2-14" parent="-2RRnZNW8ZGzTKJsOXs2-9" style="text;strokeColor=none;fillColor=none;align=center;verticalAlign=middle;whiteSpace=wrap;fontSize=16;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="[Es dueño y datos válidos]" vertex="1">
          <mxGeometry height="16" width="2257" y="189" as="geometry" />
        </mxCell>
        <UserObject label="PUT /pets/:petId/shares + Credencial Auth" mermaidId="e:Client-&gt;Auth#0" mermaidBaseStyle="endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="PUT /pets/:petId/shares + Credencial Auth" id="-2RRnZNW8ZGzTKJsOXs2-15">
          <mxCell edge="1" parent="t9UuL3YanKrGROUbNPXG-0" source="-2RRnZNW8ZGzTKJsOXs2-2" style="endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="-2RRnZNW8ZGzTKJsOXs2-3">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="273" y="121" />
              </Array>
              <mxPoint x="93" y="121" as="sourcePoint" />
              <mxPoint x="452" y="121" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="-2RRnZNW8ZGzTKJsOXs2-16" parent="t9UuL3YanKrGROUbNPXG-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="1" vertex="1">
          <mxGeometry height="20" width="20" x="83" y="111" as="geometry" />
        </mxCell>
        <UserObject label="Valida SharePetDTO { targetUserId, role, expiresAt }" mermaidId="e:Auth-&gt;Pipe#0" mermaidBaseStyle="endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="Valida SharePetDTO { targetUserId, role, expiresAt }" id="-2RRnZNW8ZGzTKJsOXs2-17">
          <mxCell edge="1" parent="t9UuL3YanKrGROUbNPXG-0" source="-2RRnZNW8ZGzTKJsOXs2-3" style="endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="-2RRnZNW8ZGzTKJsOXs2-4">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="663" y="167" />
              </Array>
              <mxPoint x="452" y="167" as="sourcePoint" />
              <mxPoint x="874" y="167" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="-2RRnZNW8ZGzTKJsOXs2-18" parent="t9UuL3YanKrGROUbNPXG-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="2" vertex="1">
          <mxGeometry height="20" width="20" x="442" y="157" as="geometry" />
        </mxCell>
        <UserObject label="upsertShare(petId, dto, currentUser)" mermaidId="e:Pipe-&gt;Ctrl#0" mermaidBaseStyle="endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="upsertShare(petId, dto, currentUser)" id="-2RRnZNW8ZGzTKJsOXs2-19">
          <mxCell edge="1" parent="t9UuL3YanKrGROUbNPXG-0" source="-2RRnZNW8ZGzTKJsOXs2-4" style="endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="-2RRnZNW8ZGzTKJsOXs2-5">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="1031" y="213" />
              </Array>
              <mxPoint x="874" y="213" as="sourcePoint" />
              <mxPoint x="1188" y="213" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="-2RRnZNW8ZGzTKJsOXs2-20" parent="t9UuL3YanKrGROUbNPXG-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="3" vertex="1">
          <mxGeometry height="20" width="20" x="864" y="203" as="geometry" />
        </mxCell>
        <UserObject label="sharePet(petId, currentUser.id, dto)" mermaidId="e:Ctrl-&gt;ShareSvc#0" mermaidBaseStyle="endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="sharePet(petId, currentUser.id, dto)" id="-2RRnZNW8ZGzTKJsOXs2-21">
          <mxCell edge="1" parent="t9UuL3YanKrGROUbNPXG-0" source="-2RRnZNW8ZGzTKJsOXs2-5" style="endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="-2RRnZNW8ZGzTKJsOXs2-6">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="1342" y="259" />
              </Array>
              <mxPoint x="1188" y="259" as="sourcePoint" />
              <mxPoint x="1496" y="259" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="-2RRnZNW8ZGzTKJsOXs2-22" parent="t9UuL3YanKrGROUbNPXG-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="4" vertex="1">
          <mxGeometry height="20" width="20" x="1178" y="249" as="geometry" />
        </mxCell>
        <UserObject label="findById(petId)" mermaidId="e:ShareSvc-&gt;PetRepo#0" mermaidBaseStyle="endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="findById(petId)" id="-2RRnZNW8ZGzTKJsOXs2-23">
          <mxCell edge="1" parent="t9UuL3YanKrGROUbNPXG-0" source="-2RRnZNW8ZGzTKJsOXs2-6" style="endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="-2RRnZNW8ZGzTKJsOXs2-7">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="1705" y="305" />
              </Array>
              <mxPoint x="1496" y="305" as="sourcePoint" />
              <mxPoint x="1913" y="305" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="-2RRnZNW8ZGzTKJsOXs2-24" parent="t9UuL3YanKrGROUbNPXG-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="5" vertex="1">
          <mxGeometry height="20" width="20" x="1486" y="295" as="geometry" />
        </mxCell>
        <UserObject label="Mascota" mermaidId="e:PetRepo-&gt;ShareSvc#0" mermaidBaseStyle="dashed=1;fixDash=1;dashPattern=3 3;endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="Mascota" id="-2RRnZNW8ZGzTKJsOXs2-25">
          <mxCell edge="1" parent="t9UuL3YanKrGROUbNPXG-0" source="-2RRnZNW8ZGzTKJsOXs2-7" style="dashed=1;fixDash=1;dashPattern=3 3;endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="-2RRnZNW8ZGzTKJsOXs2-6">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="1705" y="351" />
              </Array>
              <mxPoint x="1913" y="351" as="sourcePoint" />
              <mxPoint x="1496" y="351" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="-2RRnZNW8ZGzTKJsOXs2-26" parent="t9UuL3YanKrGROUbNPXG-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="6" vertex="1">
          <mxGeometry height="20" width="20" x="1903" y="341" as="geometry" />
        </mxCell>
        <UserObject label="NotFoundException (404)" mermaidId="e:ShareSvc-&gt;Ctrl#0" mermaidBaseStyle="dashed=1;fixDash=1;dashPattern=3 3;endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="NotFoundException (404)" id="-2RRnZNW8ZGzTKJsOXs2-27">
          <mxCell edge="1" parent="t9UuL3YanKrGROUbNPXG-0" source="-2RRnZNW8ZGzTKJsOXs2-6" style="dashed=1;fixDash=1;dashPattern=3 3;endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="-2RRnZNW8ZGzTKJsOXs2-5">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="1342" y="442" />
              </Array>
              <mxPoint x="1496" y="442" as="sourcePoint" />
              <mxPoint x="1188" y="442" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="-2RRnZNW8ZGzTKJsOXs2-28" parent="t9UuL3YanKrGROUbNPXG-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="7" vertex="1">
          <mxGeometry height="20" width="20" x="1486" y="432" as="geometry" />
        </mxCell>
        <UserObject label="ForbiddenException (403)" mermaidId="e:ShareSvc-&gt;Ctrl#1" mermaidBaseStyle="dashed=1;fixDash=1;dashPattern=3 3;endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="ForbiddenException (403)" id="-2RRnZNW8ZGzTKJsOXs2-29">
          <mxCell edge="1" parent="t9UuL3YanKrGROUbNPXG-0" source="-2RRnZNW8ZGzTKJsOXs2-6" style="dashed=1;fixDash=1;dashPattern=3 3;endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="-2RRnZNW8ZGzTKJsOXs2-5">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="1342" y="533" />
              </Array>
              <mxPoint x="1496" y="533" as="sourcePoint" />
              <mxPoint x="1188" y="533" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="-2RRnZNW8ZGzTKJsOXs2-30" parent="t9UuL3YanKrGROUbNPXG-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="8" vertex="1">
          <mxGeometry height="20" width="20" x="1486" y="523" as="geometry" />
        </mxCell>
        <UserObject label="" mermaidId="e:ShareSvc-&gt;ShareSvc#0" mermaidBaseStyle="edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=1;endArrow=block;endSize=9;verticalAlign=bottom;align=center;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="" id="-2RRnZNW8ZGzTKJsOXs2-31">
          <mxCell edge="1" parent="t9UuL3YanKrGROUbNPXG-0" source="-2RRnZNW8ZGzTKJsOXs2-6" style="edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=1;endArrow=block;endSize=9;verticalAlign=bottom;align=center;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="-2RRnZNW8ZGzTKJsOXs2-6">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="1531" y="624" />
                <mxPoint x="1535" y="636" />
                <mxPoint x="1531" y="648" />
              </Array>
              <mxPoint x="1496" y="624" as="sourcePoint" />
              <mxPoint x="1496" y="648" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="-2RRnZNW8ZGzTKJsOXs2-32" parent="t9UuL3YanKrGROUbNPXG-0" style="text;html=1;strokeColor=none;fillColor=none;align=center;verticalAlign=middle;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontSize=16;fontColor=light-dark(#333333,#cccccc);" value="Valida rol y vigencia temporal (expiresAt &gt; ahora si aplica)" vertex="1">
          <mxGeometry height="18" width="200" x="1396" y="598" as="geometry" />
        </mxCell>
        <mxCell id="-2RRnZNW8ZGzTKJsOXs2-33" parent="t9UuL3YanKrGROUbNPXG-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="9" vertex="1">
          <mxGeometry height="20" width="20" x="1486" y="614" as="geometry" />
        </mxCell>
        <UserObject label="saveShare({ mascotaId, usuarioId: dto.targetUserId, rol: dto.role, expiraEn: dto.expiresAt, revocado: false })" mermaidId="e:ShareSvc-&gt;ShareRepo#0" mermaidBaseStyle="endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="saveShare({ mascotaId, usuarioId: dto.targetUserId, rol: dto.role, expiraEn: dto.expiresAt, revocado: false })" id="-2RRnZNW8ZGzTKJsOXs2-34">
          <mxCell edge="1" parent="t9UuL3YanKrGROUbNPXG-0" source="-2RRnZNW8ZGzTKJsOXs2-6" style="endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="-2RRnZNW8ZGzTKJsOXs2-8">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="1913" y="700" />
              </Array>
              <mxPoint x="1496" y="700" as="sourcePoint" />
              <mxPoint x="2330" y="700" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="-2RRnZNW8ZGzTKJsOXs2-35" parent="t9UuL3YanKrGROUbNPXG-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="10" vertex="1">
          <mxGeometry height="20" width="20" x="1486" y="690" as="geometry" />
        </mxCell>
        <UserObject label="AccesoCompartido persistido" mermaidId="e:ShareRepo-&gt;ShareSvc#0" mermaidBaseStyle="dashed=1;fixDash=1;dashPattern=3 3;endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="AccesoCompartido persistido" id="-2RRnZNW8ZGzTKJsOXs2-36">
          <mxCell edge="1" parent="t9UuL3YanKrGROUbNPXG-0" source="-2RRnZNW8ZGzTKJsOXs2-8" style="dashed=1;fixDash=1;dashPattern=3 3;endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="-2RRnZNW8ZGzTKJsOXs2-6">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="1913" y="746" />
              </Array>
              <mxPoint x="2330" y="746" as="sourcePoint" />
              <mxPoint x="1496" y="746" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="-2RRnZNW8ZGzTKJsOXs2-37" parent="t9UuL3YanKrGROUbNPXG-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="11" vertex="1">
          <mxGeometry height="20" width="20" x="2320" y="736" as="geometry" />
        </mxCell>
        <UserObject label="ShareResponseDto" mermaidId="e:ShareSvc-&gt;Ctrl#2" mermaidBaseStyle="dashed=1;fixDash=1;dashPattern=3 3;endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="ShareResponseDto" id="-2RRnZNW8ZGzTKJsOXs2-38">
          <mxCell edge="1" parent="t9UuL3YanKrGROUbNPXG-0" source="-2RRnZNW8ZGzTKJsOXs2-6" style="dashed=1;fixDash=1;dashPattern=3 3;endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="-2RRnZNW8ZGzTKJsOXs2-5">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="1342" y="792" />
              </Array>
              <mxPoint x="1496" y="792" as="sourcePoint" />
              <mxPoint x="1188" y="792" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="-2RRnZNW8ZGzTKJsOXs2-39" parent="t9UuL3YanKrGROUbNPXG-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="12" vertex="1">
          <mxGeometry height="20" width="20" x="1486" y="782" as="geometry" />
        </mxCell>
        <UserObject label="200 OK ShareResponseDto" mermaidId="e:Ctrl-&gt;Client#0" mermaidBaseStyle="dashed=1;fixDash=1;dashPattern=3 3;endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="200 OK ShareResponseDto" id="-2RRnZNW8ZGzTKJsOXs2-40">
          <mxCell edge="1" parent="t9UuL3YanKrGROUbNPXG-0" source="-2RRnZNW8ZGzTKJsOXs2-5" style="dashed=1;fixDash=1;dashPattern=3 3;endArrow=block;endSize=9;verticalAlign=bottom;spacingBottom=2;edgeStyle=sequenceEdgeStyle;libavoidRouting=0;curved=0;rounded=0;fontSize=16;labelBackgroundColor=none;strokeWidth=1.5;strokeColor=light-dark(#333333,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" target="-2RRnZNW8ZGzTKJsOXs2-2">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="641" y="838" />
              </Array>
              <mxPoint x="1188" y="838" as="sourcePoint" />
              <mxPoint x="93" y="838" as="targetPoint" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="-2RRnZNW8ZGzTKJsOXs2-41" parent="t9UuL3YanKrGROUbNPXG-0" style="ellipse;aspect=fixed;fillColor=light-dark(#333333,#cccccc);align=center;verticalAlign=middle;fontColor=light-dark(#FFFFFF,#333333);fontSize=12;" value="13" vertex="1">
          <mxGeometry height="20" width="20" x="1178" y="828" as="geometry" />
        </mxCell>
      </root>
    </mxGraphModel>
  </diagram>
</mxfile>

```

## 4. Puntos clave de diseño en el backend
* **Controles thin en `Controller`:** Extraen parámetros/DTOs, delegan en los servicios y devuelven respuestas o excepciones HTTP estándar sin lógica de negocio pesada.
* **Autorización centralizada en `Service`:** Evalúa titularidad, rol y expiración temporal (`expiresAt`) en cada petición, garantizando que un permiso vencido o revocado deje de funcionar de inmediato.
* **Traducción consistente de errores:** Tanto las reglas de dominio como los errores de `@ovenbird/node` se traducen a códigos HTTP claros sin filtrar detalles internos ni secretos.