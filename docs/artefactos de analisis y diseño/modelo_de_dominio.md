# Modelo de Dominio — Sistema IoT de Seguimiento de Mascotas (Grupo 6)

## 1. Objetivo
Definir las entidades, atributos conceptuales, relaciones y reglas del dominio de seguimiento de mascotas, incorporando la variante **Compartir mascota y roles** del **Grupo 6 (Rodríguez)** y asegurando desacoplamiento respecto a detalles específicos de persistencia o frameworks.

## 2. Diagrama del modelo de dominio (Mermaid)

```drawio
<mxfile>
  <diagram id="U7v6gXZCRnKbb-Kzq9no" name="Página-1">
    <mxGraphModel dx="2" dy="1" grid="0" gridSize="10" guides="1" tooltips="0" connect="0" arrows="0" fold="0" page="0" pageScale="1" pageWidth="827" pageHeight="1169" math="0" shadow="0">
      <root>
        <mxCell id="KY2vDyxa4HgmyPq4mVc5-0" />
        <mxCell id="KY2vDyxa4HgmyPq4mVc5-1" parent="KY2vDyxa4HgmyPq4mVc5-0" />
        <UserObject label="" mermaidData="{&#xa;  &quot;data&quot;: &quot;classDiagram\n    class Usuario {\n        +string id\n        +string email\n        +string nombre\n        +string passwordHash\n        +boolean activo\n        +Date creadoEn\n    }\n\n    class Mascota {\n        +string id\n        +string duenoId\n        +string nombre\n        +string especie\n        +string raza\n        +Date fechaNacimiento\n        +Date creadaEn\n        +Date actualizadaEn\n    }\n\n    class Dispositivo {\n        +string id\n        +string externalDeviceId\n        +string nombre\n        +string productoId\n        +string collarLoRaId\n        +EstadoConexion estadoConexion\n        +number bateriaPct\n        +Date ultimaVezVisto\n    }\n\n    class AccesoCompartido {\n        +string id\n        +string mascotaId\n        +string usuarioId\n        +RolAcceso rol\n        +Date otorgadoEn\n        +Date expiraEn\n        +boolean revocado\n        +estaVigente(ahora: Date) boolean\n        +tienePermiso(permiso: PermisoAccion, ahora: Date) boolean\n    }\n\n    class RolAcceso {\n        &lt;&lt;enumeration&gt;&gt;\n        OWNER\n        EDITOR\n        VIEWER\n    }\n\n    class PermisoAccion {\n        &lt;&lt;enumeration&gt;&gt;\n        VER_MASCOTA\n        VER_UBICACION\n        ENVIAR_COMANDO\n        EDITAR_MASCOTA\n        ELIMINAR_MASCOTA\n        GESTIONAR_DISPOSITIVO\n        COMPARTIR_MASCOTA\n    }\n\n    class Ubicacion {\n        +number latitud\n        +number longitud\n        +Date registradaEn\n    }\n\n    Usuario \&quot;1\&quot; --&gt; \&quot;0..*\&quot; Mascota : posee como dueño\n    Mascota \&quot;0..1\&quot; --&gt; \&quot;0..1\&quot; Dispositivo : tiene vinculado\n    Mascota \&quot;1\&quot; --&gt; \&quot;0..*\&quot; AccesoCompartido : se comparte mediante\n    Usuario \&quot;1\&quot; --&gt; \&quot;0..*\&quot; AccesoCompartido : recibe acceso\n    AccesoCompartido --&gt; RolAcceso : asigna\n    RolAcceso --&gt; PermisoAccion : habilita\n    Dispositivo \&quot;1\&quot; --&gt; \&quot;0..1\&quot; Ubicacion : reporta última&quot;,&#xa;  &quot;config&quot;: null&#xa;}" id="e36cak7S1zp0hBaS9vAz-0">
          <mxCell connectable="0" parent="KY2vDyxa4HgmyPq4mVc5-1" style="group;transparentBounds=1;editIcon=1;lockedGroup=0;groupPadding=10;" vertex="1">
            <mxGeometry as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="&lt;b&gt;Usuario&lt;/b&gt;" mermaidId="n:Usuario" mermaidBaseStyle="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="&lt;b&gt;Usuario&lt;/b&gt;" id="KY2vDyxa4HgmyPq4mVc5-2">
          <mxCell parent="e36cak7S1zp0hBaS9vAz-0" style="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" vertex="1">
            <mxGeometry height="240" width="205" x="291" y="10" as="geometry" />
          </mxCell>
        </UserObject>
        <mxCell id="KY2vDyxa4HgmyPq4mVc5-3" parent="KY2vDyxa4HgmyPq4mVc5-2" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+string id" vertex="1">
          <mxGeometry height="24" width="205" y="60" as="geometry" />
        </mxCell>
        <mxCell id="KY2vDyxa4HgmyPq4mVc5-4" parent="KY2vDyxa4HgmyPq4mVc5-2" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+string email" vertex="1">
          <mxGeometry height="24" width="205" y="84" as="geometry" />
        </mxCell>
        <mxCell id="KY2vDyxa4HgmyPq4mVc5-5" parent="KY2vDyxa4HgmyPq4mVc5-2" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+string nombre" vertex="1">
          <mxGeometry height="24" width="205" y="108" as="geometry" />
        </mxCell>
        <mxCell id="KY2vDyxa4HgmyPq4mVc5-6" parent="KY2vDyxa4HgmyPq4mVc5-2" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+string passwordHash" vertex="1">
          <mxGeometry height="24" width="205" y="132" as="geometry" />
        </mxCell>
        <mxCell id="KY2vDyxa4HgmyPq4mVc5-7" parent="KY2vDyxa4HgmyPq4mVc5-2" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+boolean activo" vertex="1">
          <mxGeometry height="24" width="205" y="156" as="geometry" />
        </mxCell>
        <mxCell id="KY2vDyxa4HgmyPq4mVc5-8" parent="KY2vDyxa4HgmyPq4mVc5-2" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+Date creadoEn" vertex="1">
          <mxGeometry height="24" width="205" y="180" as="geometry" />
        </mxCell>
        <mxCell id="KY2vDyxa4HgmyPq4mVc5-9" parent="KY2vDyxa4HgmyPq4mVc5-2" style="line;strokeWidth=1;fillColor=none;spacingLeft=3;spacingRight=3;rotatable=0;points=[];strokeColor=inherit;" vertex="1">
          <mxGeometry height="24" width="205" y="204" as="geometry" />
        </mxCell>
        <UserObject label="&lt;b&gt;Mascota&lt;/b&gt;" mermaidId="n:Mascota" mermaidBaseStyle="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="&lt;b&gt;Mascota&lt;/b&gt;" id="KY2vDyxa4HgmyPq4mVc5-10">
          <mxCell parent="e36cak7S1zp0hBaS9vAz-0" style="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" vertex="1">
            <mxGeometry height="288" width="221" x="128" y="324" as="geometry" />
          </mxCell>
        </UserObject>
        <mxCell id="KY2vDyxa4HgmyPq4mVc5-11" parent="KY2vDyxa4HgmyPq4mVc5-10" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+string id" vertex="1">
          <mxGeometry height="24" width="221" y="60" as="geometry" />
        </mxCell>
        <mxCell id="KY2vDyxa4HgmyPq4mVc5-12" parent="KY2vDyxa4HgmyPq4mVc5-10" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+string duenoId" vertex="1">
          <mxGeometry height="24" width="221" y="84" as="geometry" />
        </mxCell>
        <mxCell id="KY2vDyxa4HgmyPq4mVc5-13" parent="KY2vDyxa4HgmyPq4mVc5-10" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+string nombre" vertex="1">
          <mxGeometry height="24" width="221" y="108" as="geometry" />
        </mxCell>
        <mxCell id="KY2vDyxa4HgmyPq4mVc5-14" parent="KY2vDyxa4HgmyPq4mVc5-10" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+string especie" vertex="1">
          <mxGeometry height="24" width="221" y="132" as="geometry" />
        </mxCell>
        <mxCell id="KY2vDyxa4HgmyPq4mVc5-15" parent="KY2vDyxa4HgmyPq4mVc5-10" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+string raza" vertex="1">
          <mxGeometry height="24" width="221" y="156" as="geometry" />
        </mxCell>
        <mxCell id="KY2vDyxa4HgmyPq4mVc5-16" parent="KY2vDyxa4HgmyPq4mVc5-10" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+Date fechaNacimiento" vertex="1">
          <mxGeometry height="24" width="221" y="180" as="geometry" />
        </mxCell>
        <mxCell id="KY2vDyxa4HgmyPq4mVc5-17" parent="KY2vDyxa4HgmyPq4mVc5-10" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+Date creadaEn" vertex="1">
          <mxGeometry height="24" width="221" y="204" as="geometry" />
        </mxCell>
        <mxCell id="KY2vDyxa4HgmyPq4mVc5-18" parent="KY2vDyxa4HgmyPq4mVc5-10" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+Date actualizadaEn" vertex="1">
          <mxGeometry height="24" width="221" y="228" as="geometry" />
        </mxCell>
        <mxCell id="KY2vDyxa4HgmyPq4mVc5-19" parent="KY2vDyxa4HgmyPq4mVc5-10" style="line;strokeWidth=1;fillColor=none;spacingLeft=3;spacingRight=3;rotatable=0;points=[];strokeColor=inherit;" vertex="1">
          <mxGeometry height="24" width="221" y="252" as="geometry" />
        </mxCell>
        <UserObject label="&lt;b&gt;Dispositivo&lt;/b&gt;" mermaidId="n:Dispositivo" mermaidBaseStyle="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="&lt;b&gt;Dispositivo&lt;/b&gt;" id="KY2vDyxa4HgmyPq4mVc5-20">
          <mxCell parent="e36cak7S1zp0hBaS9vAz-0" style="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" vertex="1">
            <mxGeometry height="288" width="302" x="10" y="698" as="geometry" />
          </mxCell>
        </UserObject>
        <mxCell id="KY2vDyxa4HgmyPq4mVc5-21" parent="KY2vDyxa4HgmyPq4mVc5-20" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+string id" vertex="1">
          <mxGeometry height="24" width="302" y="60" as="geometry" />
        </mxCell>
        <mxCell id="KY2vDyxa4HgmyPq4mVc5-22" parent="KY2vDyxa4HgmyPq4mVc5-20" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+string externalDeviceId" vertex="1">
          <mxGeometry height="24" width="302" y="84" as="geometry" />
        </mxCell>
        <mxCell id="KY2vDyxa4HgmyPq4mVc5-23" parent="KY2vDyxa4HgmyPq4mVc5-20" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+string nombre" vertex="1">
          <mxGeometry height="24" width="302" y="108" as="geometry" />
        </mxCell>
        <mxCell id="KY2vDyxa4HgmyPq4mVc5-24" parent="KY2vDyxa4HgmyPq4mVc5-20" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+string productoId" vertex="1">
          <mxGeometry height="24" width="302" y="132" as="geometry" />
        </mxCell>
        <mxCell id="KY2vDyxa4HgmyPq4mVc5-25" parent="KY2vDyxa4HgmyPq4mVc5-20" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+string collarLoRaId" vertex="1">
          <mxGeometry height="24" width="302" y="156" as="geometry" />
        </mxCell>
        <mxCell id="KY2vDyxa4HgmyPq4mVc5-26" parent="KY2vDyxa4HgmyPq4mVc5-20" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+EstadoConexion estadoConexion" vertex="1">
          <mxGeometry height="24" width="302" y="180" as="geometry" />
        </mxCell>
        <mxCell id="KY2vDyxa4HgmyPq4mVc5-27" parent="KY2vDyxa4HgmyPq4mVc5-20" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+number bateriaPct" vertex="1">
          <mxGeometry height="24" width="302" y="204" as="geometry" />
        </mxCell>
        <mxCell id="KY2vDyxa4HgmyPq4mVc5-28" parent="KY2vDyxa4HgmyPq4mVc5-20" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+Date ultimaVezVisto" vertex="1">
          <mxGeometry height="24" width="302" y="228" as="geometry" />
        </mxCell>
        <mxCell id="KY2vDyxa4HgmyPq4mVc5-29" parent="KY2vDyxa4HgmyPq4mVc5-20" style="line;strokeWidth=1;fillColor=none;spacingLeft=3;spacingRight=3;rotatable=0;points=[];strokeColor=inherit;" vertex="1">
          <mxGeometry height="24" width="302" y="252" as="geometry" />
        </mxCell>
        <UserObject label="&lt;b&gt;AccesoCompartido&lt;/b&gt;" mermaidId="n:AccesoCompartido" mermaidBaseStyle="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="&lt;b&gt;AccesoCompartido&lt;/b&gt;" id="KY2vDyxa4HgmyPq4mVc5-30">
          <mxCell parent="e36cak7S1zp0hBaS9vAz-0" style="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" vertex="1">
            <mxGeometry height="312" width="530" x="362" y="686" as="geometry" />
          </mxCell>
        </UserObject>
        <mxCell id="KY2vDyxa4HgmyPq4mVc5-31" parent="KY2vDyxa4HgmyPq4mVc5-30" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+string id" vertex="1">
          <mxGeometry height="24" width="530" y="60" as="geometry" />
        </mxCell>
        <mxCell id="KY2vDyxa4HgmyPq4mVc5-32" parent="KY2vDyxa4HgmyPq4mVc5-30" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+string mascotaId" vertex="1">
          <mxGeometry height="24" width="530" y="84" as="geometry" />
        </mxCell>
        <mxCell id="KY2vDyxa4HgmyPq4mVc5-33" parent="KY2vDyxa4HgmyPq4mVc5-30" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+string usuarioId" vertex="1">
          <mxGeometry height="24" width="530" y="108" as="geometry" />
        </mxCell>
        <mxCell id="KY2vDyxa4HgmyPq4mVc5-34" parent="KY2vDyxa4HgmyPq4mVc5-30" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+RolAcceso rol" vertex="1">
          <mxGeometry height="24" width="530" y="132" as="geometry" />
        </mxCell>
        <mxCell id="KY2vDyxa4HgmyPq4mVc5-35" parent="KY2vDyxa4HgmyPq4mVc5-30" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+Date otorgadoEn" vertex="1">
          <mxGeometry height="24" width="530" y="156" as="geometry" />
        </mxCell>
        <mxCell id="KY2vDyxa4HgmyPq4mVc5-36" parent="KY2vDyxa4HgmyPq4mVc5-30" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+Date expiraEn" vertex="1">
          <mxGeometry height="24" width="530" y="180" as="geometry" />
        </mxCell>
        <mxCell id="KY2vDyxa4HgmyPq4mVc5-37" parent="KY2vDyxa4HgmyPq4mVc5-30" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+boolean revocado" vertex="1">
          <mxGeometry height="24" width="530" y="204" as="geometry" />
        </mxCell>
        <mxCell id="KY2vDyxa4HgmyPq4mVc5-38" parent="KY2vDyxa4HgmyPq4mVc5-30" style="line;strokeWidth=1;fillColor=none;spacingLeft=3;spacingRight=3;rotatable=0;points=[];strokeColor=inherit;" vertex="1">
          <mxGeometry height="24" width="530" y="228" as="geometry" />
        </mxCell>
        <mxCell id="KY2vDyxa4HgmyPq4mVc5-39" parent="KY2vDyxa4HgmyPq4mVc5-30" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+estaVigente(ahora: Date) boolean" vertex="1">
          <mxGeometry height="24" width="530" y="252" as="geometry" />
        </mxCell>
        <mxCell id="KY2vDyxa4HgmyPq4mVc5-40" parent="KY2vDyxa4HgmyPq4mVc5-30" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+tienePermiso(permiso: PermisoAccion, ahora: Date) boolean" vertex="1">
          <mxGeometry height="24" width="530" y="276" as="geometry" />
        </mxCell>
        <UserObject label="&lt;b&gt;RolAcceso&lt;/b&gt;" mermaidId="n:RolAcceso" mermaidBaseStyle="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=72;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;spacingTop=24;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="&lt;b&gt;RolAcceso&lt;/b&gt;" id="KY2vDyxa4HgmyPq4mVc5-41">
          <mxCell parent="e36cak7S1zp0hBaS9vAz-0" style="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=72;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;spacingTop=24;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" vertex="1">
            <mxGeometry height="192" width="132" x="561" y="1072" as="geometry" />
          </mxCell>
        </UserObject>
        <mxCell id="KY2vDyxa4HgmyPq4mVc5-42" parent="KY2vDyxa4HgmyPq4mVc5-41" style="text;html=1;strokeColor=none;fillColor=none;align=center;verticalAlign=middle;fontSize=16;movable=0;resizable=0;rotatable=0;points=[];fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="«enumeration»" vertex="1">
          <mxGeometry height="24" width="132" y="12" as="geometry" />
        </mxCell>
        <mxCell id="KY2vDyxa4HgmyPq4mVc5-43" parent="KY2vDyxa4HgmyPq4mVc5-41" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="OWNER" vertex="1">
          <mxGeometry height="24" width="132" y="84" as="geometry" />
        </mxCell>
        <mxCell id="KY2vDyxa4HgmyPq4mVc5-44" parent="KY2vDyxa4HgmyPq4mVc5-41" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="EDITOR" vertex="1">
          <mxGeometry height="24" width="132" y="108" as="geometry" />
        </mxCell>
        <mxCell id="KY2vDyxa4HgmyPq4mVc5-45" parent="KY2vDyxa4HgmyPq4mVc5-41" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="VIEWER" vertex="1">
          <mxGeometry height="24" width="132" y="132" as="geometry" />
        </mxCell>
        <mxCell id="KY2vDyxa4HgmyPq4mVc5-46" parent="KY2vDyxa4HgmyPq4mVc5-41" style="line;strokeWidth=1;fillColor=none;spacingLeft=3;spacingRight=3;rotatable=0;points=[];strokeColor=inherit;" vertex="1">
          <mxGeometry height="24" width="132" y="156" as="geometry" />
        </mxCell>
        <UserObject label="&lt;b&gt;PermisoAccion&lt;/b&gt;" mermaidId="n:PermisoAccion" mermaidBaseStyle="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=72;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;spacingTop=24;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="&lt;b&gt;PermisoAccion&lt;/b&gt;" id="KY2vDyxa4HgmyPq4mVc5-47">
          <mxCell parent="e36cak7S1zp0hBaS9vAz-0" style="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=72;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;spacingTop=24;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" vertex="1">
            <mxGeometry height="288" width="255" x="499" y="1338" as="geometry" />
          </mxCell>
        </UserObject>
        <mxCell id="KY2vDyxa4HgmyPq4mVc5-48" parent="KY2vDyxa4HgmyPq4mVc5-47" style="text;html=1;strokeColor=none;fillColor=none;align=center;verticalAlign=middle;fontSize=16;movable=0;resizable=0;rotatable=0;points=[];fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="«enumeration»" vertex="1">
          <mxGeometry height="24" width="255" y="12" as="geometry" />
        </mxCell>
        <mxCell id="KY2vDyxa4HgmyPq4mVc5-49" parent="KY2vDyxa4HgmyPq4mVc5-47" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="VER_MASCOTA" vertex="1">
          <mxGeometry height="24" width="255" y="84" as="geometry" />
        </mxCell>
        <mxCell id="KY2vDyxa4HgmyPq4mVc5-50" parent="KY2vDyxa4HgmyPq4mVc5-47" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="VER_UBICACION" vertex="1">
          <mxGeometry height="24" width="255" y="108" as="geometry" />
        </mxCell>
        <mxCell id="KY2vDyxa4HgmyPq4mVc5-51" parent="KY2vDyxa4HgmyPq4mVc5-47" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="ENVIAR_COMANDO" vertex="1">
          <mxGeometry height="24" width="255" y="132" as="geometry" />
        </mxCell>
        <mxCell id="KY2vDyxa4HgmyPq4mVc5-52" parent="KY2vDyxa4HgmyPq4mVc5-47" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="EDITAR_MASCOTA" vertex="1">
          <mxGeometry height="24" width="255" y="156" as="geometry" />
        </mxCell>
        <mxCell id="KY2vDyxa4HgmyPq4mVc5-53" parent="KY2vDyxa4HgmyPq4mVc5-47" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="ELIMINAR_MASCOTA" vertex="1">
          <mxGeometry height="24" width="255" y="180" as="geometry" />
        </mxCell>
        <mxCell id="KY2vDyxa4HgmyPq4mVc5-54" parent="KY2vDyxa4HgmyPq4mVc5-47" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="GESTIONAR_DISPOSITIVO" vertex="1">
          <mxGeometry height="24" width="255" y="204" as="geometry" />
        </mxCell>
        <mxCell id="KY2vDyxa4HgmyPq4mVc5-55" parent="KY2vDyxa4HgmyPq4mVc5-47" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="COMPARTIR_MASCOTA" vertex="1">
          <mxGeometry height="24" width="255" y="228" as="geometry" />
        </mxCell>
        <mxCell id="KY2vDyxa4HgmyPq4mVc5-56" parent="KY2vDyxa4HgmyPq4mVc5-47" style="line;strokeWidth=1;fillColor=none;spacingLeft=3;spacingRight=3;rotatable=0;points=[];strokeColor=inherit;" vertex="1">
          <mxGeometry height="24" width="255" y="252" as="geometry" />
        </mxCell>
        <UserObject label="&lt;b&gt;Ubicacion&lt;/b&gt;" mermaidId="n:Ubicacion" mermaidBaseStyle="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="&lt;b&gt;Ubicacion&lt;/b&gt;" id="KY2vDyxa4HgmyPq4mVc5-57">
          <mxCell parent="e36cak7S1zp0hBaS9vAz-0" style="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" vertex="1">
            <mxGeometry height="168" width="195" x="63" y="1084" as="geometry" />
          </mxCell>
        </UserObject>
        <mxCell id="KY2vDyxa4HgmyPq4mVc5-58" parent="KY2vDyxa4HgmyPq4mVc5-57" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+number latitud" vertex="1">
          <mxGeometry height="24" width="195" y="60" as="geometry" />
        </mxCell>
        <mxCell id="KY2vDyxa4HgmyPq4mVc5-59" parent="KY2vDyxa4HgmyPq4mVc5-57" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+number longitud" vertex="1">
          <mxGeometry height="24" width="195" y="84" as="geometry" />
        </mxCell>
        <mxCell id="KY2vDyxa4HgmyPq4mVc5-60" parent="KY2vDyxa4HgmyPq4mVc5-57" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+Date registradaEn" vertex="1">
          <mxGeometry height="24" width="195" y="108" as="geometry" />
        </mxCell>
        <mxCell id="KY2vDyxa4HgmyPq4mVc5-61" parent="KY2vDyxa4HgmyPq4mVc5-57" style="line;strokeWidth=1;fillColor=none;spacingLeft=3;spacingRight=3;rotatable=0;points=[];strokeColor=inherit;" vertex="1">
          <mxGeometry height="24" width="195" y="132" as="geometry" />
        </mxCell>
        <UserObject label="posee como dueño" mermaidId="e:Usuario-&gt;Mascota#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);html=1;fontSize=16;labelBackgroundColor=light-dark(#ECECFF,#1f2020);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);exitX=0;exitY=0.93;entryX=0.5;entryY=0;" mermaidBaseValue="posee como dueño" id="KY2vDyxa4HgmyPq4mVc5-62">
          <mxCell edge="1" parent="e36cak7S1zp0hBaS9vAz-0" source="KY2vDyxa4HgmyPq4mVc5-2" style="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);html=1;fontSize=16;labelBackgroundColor=light-dark(#ECECFF,#1f2020);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);exitX=0;exitY=0.93;entryX=0.5;entryY=0;" target="KY2vDyxa4HgmyPq4mVc5-10">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="239" y="287" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="KY2vDyxa4HgmyPq4mVc5-63" parent="KY2vDyxa4HgmyPq4mVc5-62" style="edgeLabel;resizable=0;labelBackgroundColor=none;fontSize=11;spacing=8;align=right;verticalAlign=top;" value="1" vertex="1">
          <mxGeometry relative="1" x="-1" as="geometry" />
        </mxCell>
        <mxCell id="KY2vDyxa4HgmyPq4mVc5-64" parent="KY2vDyxa4HgmyPq4mVc5-62" style="edgeLabel;resizable=0;labelBackgroundColor=none;fontSize=11;spacing=8;align=left;verticalAlign=bottom;" value="0..*" vertex="1">
          <mxGeometry relative="1" x="1" as="geometry" />
        </mxCell>
        <UserObject label="tiene vinculado" mermaidId="e:Mascota-&gt;Dispositivo#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);html=1;fontSize=16;labelBackgroundColor=light-dark(#ECECFF,#1f2020);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);exitX=0.22;exitY=1;entryX=0.5;entryY=0;" mermaidBaseValue="tiene vinculado" id="KY2vDyxa4HgmyPq4mVc5-65">
          <mxCell edge="1" parent="e36cak7S1zp0hBaS9vAz-0" source="KY2vDyxa4HgmyPq4mVc5-10" style="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);html=1;fontSize=16;labelBackgroundColor=light-dark(#ECECFF,#1f2020);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);exitX=0.22;exitY=1;entryX=0.5;entryY=0;" target="KY2vDyxa4HgmyPq4mVc5-20">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="161" y="649" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="KY2vDyxa4HgmyPq4mVc5-66" parent="KY2vDyxa4HgmyPq4mVc5-65" style="edgeLabel;resizable=0;labelBackgroundColor=none;fontSize=11;spacing=8;align=right;verticalAlign=top;" value="0..1" vertex="1">
          <mxGeometry relative="1" x="-1" as="geometry" />
        </mxCell>
        <mxCell id="KY2vDyxa4HgmyPq4mVc5-67" parent="KY2vDyxa4HgmyPq4mVc5-65" style="edgeLabel;resizable=0;labelBackgroundColor=none;fontSize=11;spacing=8;align=left;verticalAlign=bottom;" value="0..1" vertex="1">
          <mxGeometry relative="1" x="1" as="geometry" />
        </mxCell>
        <UserObject label="se comparte mediante" mermaidId="e:Mascota-&gt;AccesoCompartido#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);html=1;fontSize=16;labelBackgroundColor=light-dark(#ECECFF,#1f2020);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);exitX=1;exitY=0.8;entryX=0.26;entryY=0;" mermaidBaseValue="se comparte mediante" id="KY2vDyxa4HgmyPq4mVc5-68">
          <mxCell edge="1" parent="e36cak7S1zp0hBaS9vAz-0" source="KY2vDyxa4HgmyPq4mVc5-10" style="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);html=1;fontSize=16;labelBackgroundColor=light-dark(#ECECFF,#1f2020);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);exitX=1;exitY=0.8;entryX=0.26;entryY=0;" target="KY2vDyxa4HgmyPq4mVc5-30">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="471" y="649" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="KY2vDyxa4HgmyPq4mVc5-69" parent="KY2vDyxa4HgmyPq4mVc5-68" style="edgeLabel;resizable=0;labelBackgroundColor=none;fontSize=11;spacing=8;align=left;verticalAlign=top;" value="1" vertex="1">
          <mxGeometry relative="1" x="-1" as="geometry" />
        </mxCell>
        <mxCell id="KY2vDyxa4HgmyPq4mVc5-70" parent="KY2vDyxa4HgmyPq4mVc5-68" style="edgeLabel;resizable=0;labelBackgroundColor=none;fontSize=11;spacing=8;align=right;verticalAlign=bottom;" value="0..*" vertex="1">
          <mxGeometry relative="1" x="1" as="geometry" />
        </mxCell>
        <UserObject label="recibe acceso" mermaidId="e:Usuario-&gt;AccesoCompartido#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);html=1;fontSize=16;labelBackgroundColor=light-dark(#ECECFF,#1f2020);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);exitX=1;exitY=0.74;entryX=0.58;entryY=0;" mermaidBaseValue="recibe acceso" id="KY2vDyxa4HgmyPq4mVc5-71">
          <mxCell edge="1" parent="e36cak7S1zp0hBaS9vAz-0" source="KY2vDyxa4HgmyPq4mVc5-2" style="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);html=1;fontSize=16;labelBackgroundColor=light-dark(#ECECFF,#1f2020);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);exitX=1;exitY=0.74;entryX=0.58;entryY=0;" target="KY2vDyxa4HgmyPq4mVc5-30">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="677" y="287" />
                <mxPoint x="677" y="468" />
                <mxPoint x="677" y="649" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="KY2vDyxa4HgmyPq4mVc5-72" parent="KY2vDyxa4HgmyPq4mVc5-71" style="edgeLabel;resizable=0;labelBackgroundColor=none;fontSize=11;spacing=8;align=right;verticalAlign=top;" value="1" vertex="1">
          <mxGeometry relative="1" x="-1" as="geometry" />
        </mxCell>
        <mxCell id="KY2vDyxa4HgmyPq4mVc5-73" parent="KY2vDyxa4HgmyPq4mVc5-71" style="edgeLabel;resizable=0;labelBackgroundColor=none;fontSize=11;spacing=8;align=left;verticalAlign=bottom;" value="0..*" vertex="1">
          <mxGeometry relative="1" x="1" as="geometry" />
        </mxCell>
        <UserObject label="asigna" mermaidId="e:AccesoCompartido-&gt;RolAcceso#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);html=1;fontSize=16;labelBackgroundColor=light-dark(#ECECFF,#1f2020);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=0.5;entryY=0;" mermaidBaseValue="asigna" id="KY2vDyxa4HgmyPq4mVc5-74">
          <mxCell edge="1" parent="e36cak7S1zp0hBaS9vAz-0" source="KY2vDyxa4HgmyPq4mVc5-30" style="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);html=1;fontSize=16;labelBackgroundColor=light-dark(#ECECFF,#1f2020);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=0.5;entryY=0;" target="KY2vDyxa4HgmyPq4mVc5-41">
            <mxGeometry relative="1" as="geometry">
              <Array as="points" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="habilita" mermaidId="e:RolAcceso-&gt;PermisoAccion#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);html=1;fontSize=16;labelBackgroundColor=light-dark(#ECECFF,#1f2020);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=0.5;entryY=0;" mermaidBaseValue="habilita" id="KY2vDyxa4HgmyPq4mVc5-75">
          <mxCell edge="1" parent="e36cak7S1zp0hBaS9vAz-0" source="KY2vDyxa4HgmyPq4mVc5-41" style="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);html=1;fontSize=16;labelBackgroundColor=light-dark(#ECECFF,#1f2020);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=0.5;entryY=0;" target="KY2vDyxa4HgmyPq4mVc5-47">
            <mxGeometry relative="1" as="geometry">
              <Array as="points" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="reporta última" mermaidId="e:Dispositivo-&gt;Ubicacion#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);html=1;fontSize=16;labelBackgroundColor=light-dark(#ECECFF,#1f2020);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=0.5;entryY=0;" mermaidBaseValue="reporta última" id="KY2vDyxa4HgmyPq4mVc5-76">
          <mxCell edge="1" parent="e36cak7S1zp0hBaS9vAz-0" source="KY2vDyxa4HgmyPq4mVc5-20" style="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);html=1;fontSize=16;labelBackgroundColor=light-dark(#ECECFF,#1f2020);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=0.5;entryY=0;" target="KY2vDyxa4HgmyPq4mVc5-57">
            <mxGeometry relative="1" as="geometry">
              <Array as="points" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <mxCell id="KY2vDyxa4HgmyPq4mVc5-77" parent="KY2vDyxa4HgmyPq4mVc5-76" style="edgeLabel;resizable=0;labelBackgroundColor=none;fontSize=11;spacing=8;align=right;verticalAlign=top;" value="1" vertex="1">
          <mxGeometry relative="1" x="-1" as="geometry" />
        </mxCell>
        <mxCell id="KY2vDyxa4HgmyPq4mVc5-78" parent="KY2vDyxa4HgmyPq4mVc5-76" style="edgeLabel;resizable=0;labelBackgroundColor=none;fontSize=11;spacing=8;align=left;verticalAlign=bottom;" value="0..1" vertex="1">
          <mxGeometry relative="1" x="1" as="geometry" />
        </mxCell>
      </root>
    </mxGraphModel>
  </diagram>
</mxfile>

```

## 3. Entidades, enumeraciones y reglas del dominio

### 3.1 `Usuario`
* Representa una cuenta registrada en el sistema (dueño o usuario invitado).
* Mantiene un identificador interno inmutable (`id`), su correo/identificador de acceso y el hash de contraseña (`passwordHash`); **nunca** almacena ni expone la contraseña en texto plano.

### 3.2 `Mascota`
* Entidad central del dominio gestionada mediante CRUD.
* Tiene un `duenoId` que identifica a su propietario original.
* Puede tener asociado a lo sumo un `Dispositivo` activo a la vez (o ninguno si aún no se vinculó o ya se desvinculó).

### 3.3 `Dispositivo`
* Representa la unidad/conjunto de seguimiento asociado en Ovenbird IoT Cloud (y su referencia de enlace con el collar).
* Conserva el identificador del dispositivo en la plataforma (`externalDeviceId`), el estado de conexión, nivel de batería y marca temporal de última comunicación (`ultimaVezVisto`).
* La identidad y claves de cada dispositivo son propias y nunca se comparten entre grupos ni se exponen en el frontend.

### 3.4 `AccesoCompartido` (Núcleo de la variante del Grupo 6)
* Modela la relación de compartir una `Mascota` con otro `Usuario` (`usuarioId`) bajo un `RolAcceso` y una vigencia opcional (`expiraEn`).
* **Vigencia temporal:** Si `revocado` es `true`, el acceso no es válido. Si `expiraEn` está definido y `ahora >= expiraEn`, el acceso ha expirado y deja de otorgar permisos de forma automática.
* **Principio de menor privilegio:** Un usuario invitado solo accede a la información y operaciones explícitamente habilitadas por su rol vigente.

### 3.5 `RolAcceso` y `PermisoAccion`
* **`OWNER` (Dueño):** Control total sobre la mascota, su dispositivo vinculado, comandos y gestión de `AccesoCompartido` (otorgar, modificar, revocar).
* **`EDITOR` (p. ej., familiar de confianza):** Puede consultar ubicación/estado de la mascota compartida y, si corresponde, operar comandos básicos habilitados sin poder eliminar la mascota ni administrar roles de otros usuarios.
* **`VIEWER` (p. ej., paseador o invitado de consulta):** Puede consultar la mascota y ver su ubicación/estado en vivo mientras el permiso esté vigente, sin poder modificar datos sensibles, desvincular dispositivos ni administrar permisos.

## 4. Invariantes del dominio
1. Una `Mascota` siempre tiene un único dueño (`duenoId`); no se puede crear un `AccesoCompartido` para el propio dueño como si fuera invitado.
2. Todo acceso de un invitado debe verificarse en el servidor evaluando existencia, no revocación, vigencia temporal (`expiraEn`) y permiso asociado al `RolAcceso`.
3. Un `Dispositivo` solo puede estar vinculado a una `Mascota` a la vez dentro del *tenant* del grupo.