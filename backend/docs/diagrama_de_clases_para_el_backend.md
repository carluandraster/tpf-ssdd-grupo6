# Diagrama de Clases para el Backend NestJS — Grupo 6

## 1. Propósito
Definir la estructura orientada a objetos y modular del backend en **NestJS**, organizada por dominios (autenticación, mascotas, compartir y roles, dispositivos e integración con Ovenbird IoT Cloud), con DTOs validados, servicios inyectables y contratos de persistencia intercambiables.

## 2. Diagrama de clases (Mermaid)

```drawio
<mxfile>
  <diagram id="WG-w5wgxfM00KxytJd1q" name="Página-1">
    <mxGraphModel dx="2" dy="1" grid="0" gridSize="10" guides="1" tooltips="0" connect="0" arrows="0" fold="0" page="0" pageScale="1" pageWidth="827" pageHeight="1169" math="0" shadow="0">
      <root>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-0" />
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-1" parent="TEGk4Wffix7c8DNJ0GrP-0" />
        <UserObject label="" mermaidData="{&#xa;  &quot;data&quot;: &quot;classDiagram\r\n    class AuthModule\r\n    class PetsModule\r\n    class SharingModule\r\n    class DevicesModule\r\n    class OvenbirdModule\r\n\r\n    class AuthController {\r\n        -AuthService authService\r\n        +register(dto: RegisterDto) Promise~AuthResponseDto~\r\n        +login(dto: LoginDto) Promise~AuthResponseDto~\r\n    }\r\n\r\n    class PetsController {\r\n        -PetsService petsService\r\n        +findAll(user: CurrentUser, query: PaginationQueryDto) Promise~PaginatedPetsDto~\r\n        +findOne(petId: string, user: CurrentUser) Promise~PetResponseDto~\r\n        +create(dto: CreatePetDto, user: CurrentUser) Promise~PetResponseDto~\r\n        +update(petId: string, dto: UpdatePetDto, user: CurrentUser) Promise~PetResponseDto~\r\n        +remove(petId: string, user: CurrentUser) Promise~void~\r\n    }\r\n\r\n    class SharingController {\r\n        -SharingService sharingService\r\n        +listShares(petId: string, user: CurrentUser) Promise~ShareResponseDto[]~\r\n        +grantOrUpdateShare(petId: string, dto: SharePetDto, user: CurrentUser) Promise~ShareResponseDto~\r\n        +revokeShare(petId: string, shareId: string, user: CurrentUser) Promise~void~\r\n        +getSharedWithMe(user: CurrentUser, query: PaginationQueryDto) Promise~PaginatedSharedPetsDto~\r\n    }\r\n\r\n    class DevicesController {\r\n        -DevicesService devicesService\r\n        +createPairingCode(user: CurrentUser) Promise~PairingCodeResponseDto~\r\n        +listAvailableDevices(user: CurrentUser) Promise~DeviceDto[]~\r\n        +linkDevice(petId: string, dto: LinkDeviceDto, user: CurrentUser) Promise~PetResponseDto~\r\n        +unlinkDevice(petId: string, user: CurrentUser) Promise~void~\r\n        +createEmbedToken(dto: EmbedTokenRequestDto, user: CurrentUser) Promise~EmbedTokenResponseDto~\r\n    }\r\n\r\n    class AuthService {\r\n        -IUserRepository userRepository\r\n        +register(dto: RegisterDto) Promise~AuthResponseDto~\r\n        +login(dto: LoginDto) Promise~AuthResponseDto~\r\n        +validateUser(userId: string) Promise~User~\r\n    }\r\n\r\n    class PetsService {\r\n        -IPetRepository petRepository\r\n        -SharingService sharingService\r\n        +findAllForUser(userId: string, query: PaginationQueryDto) Promise~PaginatedPetsDto~\r\n        +findOneAuthorized(petId: string, userId: string) Promise~PetResponseDto~\r\n        +create(dto: CreatePetDto, ownerId: string) Promise~PetResponseDto~\r\n        +update(petId: string, dto: UpdatePetDto, actorId: string) Promise~PetResponseDto~\r\n        +remove(petId: string, actorId: string) Promise~void~\r\n    }\r\n\r\n    class SharingService {\r\n        -ISharingRepository sharingRepository\r\n        -IPetRepository petRepository\r\n        +grantOrUpdateShare(petId: string, ownerId: string, dto: SharePetDto) Promise~ShareResponseDto~\r\n        +revokeShare(petId: string, shareId: string, ownerId: string) Promise~void~\r\n        +listSharesForPet(petId: string, ownerId: string) Promise~ShareResponseDto[]~\r\n        +listSharedPetsForGuest(guestUserId: string, query: PaginationQueryDto) Promise~PaginatedSharedPetsDto~\r\n        +assertPermission(petId: string, userId: string, requiredPermission: PermisoAccion) Promise~void~\r\n        +getAuthorizedDeviceIds(userId: string, petId?: string) Promise~string[]~\r\n    }\r\n\r\n    class DevicesService {\r\n        -IPetRepository petRepository\r\n        -SharingService sharingService\r\n        -OvenbirdService ovenbirdService\r\n        +createPairingCode(userId: string) Promise~PairingCodeResponseDto~\r\n        +listAvailableDevices(userId: string) Promise~DeviceDto[]~\r\n        +linkDevice(petId: string, dto: LinkDeviceDto, actorId: string) Promise~PetResponseDto~\r\n        +unlinkDevice(petId: string, actorId: string) Promise~void~\r\n        +issueEmbedToken(userId: string, petId?: string) Promise~EmbedTokenResponseDto~\r\n    }\r\n\r\n    class OvenbirdService {\r\n        -OvenbirdClient sdkClient\r\n        +createPairingCode() Promise~PairingCodeResponseDto~\r\n        +listDevices() Promise~DeviceDto[]~\r\n        +createEmbedToken(deviceIds: string[]) Promise~EmbedTokenResponseDto~\r\n        -mapSdkError(err: unknown) HttpException\r\n    }\r\n\r\n    class IUserRepository {\r\n        &lt;&lt;interface&gt;&gt;\r\n        +findById(id: string) Promise~User~\r\n        +findByEmail(email: string) Promise~User~\r\n        +create(user: User) Promise~User~\r\n    }\r\n\r\n    class IPetRepository {\r\n        &lt;&lt;interface&gt;&gt;\r\n        +findById(id: string) Promise~Pet~\r\n        +findManyByOwner(ownerId: string, skip: number, take: number) Promise~Pet[]~\r\n        +countByOwner(ownerId: string) Promise~number~\r\n        +create(pet: Pet) Promise~Pet~\r\n        +update(pet: Pet) Promise~Pet~\r\n        +delete(id: string) Promise~void~\r\n    }\r\n\r\n    class ISharingRepository {\r\n        &lt;&lt;interface&gt;&gt;\r\n        +findById(shareId: string) Promise~AccesoCompartido~\r\n        +findActiveByPetAndUser(petId: string, userId: string) Promise~AccesoCompartido~\r\n        +findAllByPet(petId: string) Promise~AccesoCompartido[]~\r\n        +findAllByGuest(userId: string, skip: number, take: number) Promise~AccesoCompartido[]~\r\n        +countByGuest(userId: string) Promise~number~\r\n        +save(share: AccesoCompartido) Promise~AccesoCompartido~\r\n        +delete(shareId: string) Promise~void~\r\n    }\r\n\r\n    class SharePetDto {\r\n        +string targetUserId\r\n        +RolAcceso role\r\n        +string expiresAt\r\n    }\r\n\r\n    class ShareResponseDto {\r\n        +string id\r\n        +string mascotaId\r\n        +string usuarioId\r\n        +RolAcceso rol\r\n        +string otorgadoEn\r\n        +string expiraEn\r\n        +boolean vigente\r\n    }\r\n\r\n    AuthModule --&gt; AuthController\r\n    AuthModule --&gt; AuthService\r\n    PetsModule --&gt; PetsController\r\n    PetsModule --&gt; PetsService\r\n    SharingModule --&gt; SharingController\r\n    SharingModule --&gt; SharingService\r\n    DevicesModule --&gt; DevicesController\r\n    DevicesModule --&gt; DevicesService\r\n    OvenbirdModule --&gt; OvenbirdService\r\n\r\n    AuthController --&gt; AuthService\r\n    PetsController --&gt; PetsService\r\n    SharingController --&gt; SharingService\r\n    DevicesController --&gt; DevicesService\r\n\r\n    AuthService --&gt; IUserRepository\r\n    PetsService --&gt; IPetRepository\r\n    PetsService --&gt; SharingService\r\n    SharingService --&gt; ISharingRepository\r\n    SharingService --&gt; IPetRepository\r\n    DevicesService --&gt; IPetRepository\r\n    DevicesService --&gt; SharingService\r\n    DevicesService --&gt; OvenbirdService\r\n    OvenbirdService --&gt; OvenbirdModule\r\n\r\n    SharingController ..&gt; SharePetDto\r\n    SharingController ..&gt; ShareResponseDto\r\n    SharingService ..&gt; SharePetDto\r\n    SharingService ..&gt; ShareResponseDto&quot;,&#xa;  &quot;config&quot;: null&#xa;}" id="6gsTI7zU0sBeZyYW56Pf-0">
          <mxCell connectable="0" parent="TEGk4Wffix7c8DNJ0GrP-1" style="group;transparentBounds=1;editIcon=1;lockedGroup=0;groupPadding=10;" vertex="1">
            <mxGeometry as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="&lt;b&gt;AuthModule&lt;/b&gt;" mermaidId="n:AuthModule" mermaidBaseStyle="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=6;marginBottom=6;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="&lt;b&gt;AuthModule&lt;/b&gt;" id="TEGk4Wffix7c8DNJ0GrP-2">
          <mxCell parent="6gsTI7zU0sBeZyYW56Pf-0" style="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=6;marginBottom=6;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" vertex="1">
            <mxGeometry height="84" width="108" x="1183" y="10" as="geometry" />
          </mxCell>
        </UserObject>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-3" parent="TEGk4Wffix7c8DNJ0GrP-2" style="line;strokeWidth=1;fillColor=none;spacingLeft=3;spacingRight=3;rotatable=0;points=[];strokeColor=inherit;" vertex="1">
          <mxGeometry height="24" width="108" y="54" as="geometry" />
        </mxCell>
        <UserObject label="&lt;b&gt;PetsModule&lt;/b&gt;" mermaidId="n:PetsModule" mermaidBaseStyle="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=6;marginBottom=6;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="&lt;b&gt;PetsModule&lt;/b&gt;" id="TEGk4Wffix7c8DNJ0GrP-4">
          <mxCell parent="6gsTI7zU0sBeZyYW56Pf-0" style="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=6;marginBottom=6;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" vertex="1">
            <mxGeometry height="84" width="105" x="2116" y="10" as="geometry" />
          </mxCell>
        </UserObject>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-5" parent="TEGk4Wffix7c8DNJ0GrP-4" style="line;strokeWidth=1;fillColor=none;spacingLeft=3;spacingRight=3;rotatable=0;points=[];strokeColor=inherit;" vertex="1">
          <mxGeometry height="24" width="105" y="54" as="geometry" />
        </mxCell>
        <UserObject label="&lt;b&gt;SharingModule&lt;/b&gt;" mermaidId="n:SharingModule" mermaidBaseStyle="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=6;marginBottom=6;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="&lt;b&gt;SharingModule&lt;/b&gt;" id="TEGk4Wffix7c8DNJ0GrP-6">
          <mxCell parent="6gsTI7zU0sBeZyYW56Pf-0" style="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=6;marginBottom=6;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" vertex="1">
            <mxGeometry height="84" width="127" x="1227" y="222" as="geometry" />
          </mxCell>
        </UserObject>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-7" parent="TEGk4Wffix7c8DNJ0GrP-6" style="line;strokeWidth=1;fillColor=none;spacingLeft=3;spacingRight=3;rotatable=0;points=[];strokeColor=inherit;" vertex="1">
          <mxGeometry height="24" width="127" y="54" as="geometry" />
        </mxCell>
        <UserObject label="&lt;b&gt;DevicesModule&lt;/b&gt;" mermaidId="n:DevicesModule" mermaidBaseStyle="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=6;marginBottom=6;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="&lt;b&gt;DevicesModule&lt;/b&gt;" id="TEGk4Wffix7c8DNJ0GrP-8">
          <mxCell parent="6gsTI7zU0sBeZyYW56Pf-0" style="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=6;marginBottom=6;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" vertex="1">
            <mxGeometry height="84" width="129" x="2945" y="10" as="geometry" />
          </mxCell>
        </UserObject>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-9" parent="TEGk4Wffix7c8DNJ0GrP-8" style="line;strokeWidth=1;fillColor=none;spacingLeft=3;spacingRight=3;rotatable=0;points=[];strokeColor=inherit;" vertex="1">
          <mxGeometry height="24" width="129" y="54" as="geometry" />
        </mxCell>
        <UserObject label="&lt;b&gt;OvenbirdModule&lt;/b&gt;" mermaidId="n:OvenbirdModule" mermaidBaseStyle="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=6;marginBottom=6;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="&lt;b&gt;OvenbirdModule&lt;/b&gt;" id="TEGk4Wffix7c8DNJ0GrP-10">
          <mxCell parent="6gsTI7zU0sBeZyYW56Pf-0" style="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=6;marginBottom=6;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" vertex="1">
            <mxGeometry height="84" width="140" x="3163" y="1212" as="geometry" />
          </mxCell>
        </UserObject>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-11" parent="TEGk4Wffix7c8DNJ0GrP-10" style="line;strokeWidth=1;fillColor=none;spacingLeft=3;spacingRight=3;rotatable=0;points=[];strokeColor=inherit;" vertex="1">
          <mxGeometry height="24" width="140" y="54" as="geometry" />
        </mxCell>
        <UserObject label="&lt;b&gt;AuthController&lt;/b&gt;" mermaidId="n:AuthController" mermaidBaseStyle="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="&lt;b&gt;AuthController&lt;/b&gt;" id="TEGk4Wffix7c8DNJ0GrP-12">
          <mxCell parent="6gsTI7zU0sBeZyYW56Pf-0" style="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" vertex="1">
            <mxGeometry height="168" width="470" x="1404" y="180" as="geometry" />
          </mxCell>
        </UserObject>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-13" parent="TEGk4Wffix7c8DNJ0GrP-12" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="-AuthService authService" vertex="1">
          <mxGeometry height="24" width="470" y="60" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-14" parent="TEGk4Wffix7c8DNJ0GrP-12" style="line;strokeWidth=1;fillColor=none;spacingLeft=3;spacingRight=3;rotatable=0;points=[];strokeColor=inherit;" vertex="1">
          <mxGeometry height="24" width="470" y="84" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-15" parent="TEGk4Wffix7c8DNJ0GrP-12" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+register(dto: RegisterDto) Promise&lt;AuthResponseDto&gt;" vertex="1">
          <mxGeometry height="24" width="470" y="108" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-16" parent="TEGk4Wffix7c8DNJ0GrP-12" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+login(dto: LoginDto) Promise&lt;AuthResponseDto&gt;" vertex="1">
          <mxGeometry height="24" width="470" y="132" as="geometry" />
        </mxCell>
        <UserObject label="&lt;b&gt;PetsController&lt;/b&gt;" mermaidId="n:PetsController" mermaidBaseStyle="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="&lt;b&gt;PetsController&lt;/b&gt;" id="TEGk4Wffix7c8DNJ0GrP-17">
          <mxCell parent="6gsTI7zU0sBeZyYW56Pf-0" style="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" vertex="1">
            <mxGeometry height="240" width="707" x="2009" y="144" as="geometry" />
          </mxCell>
        </UserObject>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-18" parent="TEGk4Wffix7c8DNJ0GrP-17" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="-PetsService petsService" vertex="1">
          <mxGeometry height="24" width="707" y="60" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-19" parent="TEGk4Wffix7c8DNJ0GrP-17" style="line;strokeWidth=1;fillColor=none;spacingLeft=3;spacingRight=3;rotatable=0;points=[];strokeColor=inherit;" vertex="1">
          <mxGeometry height="24" width="707" y="84" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-20" parent="TEGk4Wffix7c8DNJ0GrP-17" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+findAll(user: CurrentUser, query: PaginationQueryDto) Promise&lt;PaginatedPetsDto&gt;" vertex="1">
          <mxGeometry height="24" width="707" y="108" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-21" parent="TEGk4Wffix7c8DNJ0GrP-17" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+findOne(petId: string, user: CurrentUser) Promise&lt;PetResponseDto&gt;" vertex="1">
          <mxGeometry height="24" width="707" y="132" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-22" parent="TEGk4Wffix7c8DNJ0GrP-17" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+create(dto: CreatePetDto, user: CurrentUser) Promise&lt;PetResponseDto&gt;" vertex="1">
          <mxGeometry height="24" width="707" y="156" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-23" parent="TEGk4Wffix7c8DNJ0GrP-17" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+update(petId: string, dto: UpdatePetDto, user: CurrentUser) Promise&lt;PetResponseDto&gt;" vertex="1">
          <mxGeometry height="24" width="707" y="180" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-24" parent="TEGk4Wffix7c8DNJ0GrP-17" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+remove(petId: string, user: CurrentUser) Promise&lt;void&gt;" vertex="1">
          <mxGeometry height="24" width="707" y="204" as="geometry" />
        </mxCell>
        <UserObject label="&lt;b&gt;SharingController&lt;/b&gt;" mermaidId="n:SharingController" mermaidBaseStyle="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="&lt;b&gt;SharingController&lt;/b&gt;" id="TEGk4Wffix7c8DNJ0GrP-25">
          <mxCell parent="6gsTI7zU0sBeZyYW56Pf-0" style="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" vertex="1">
            <mxGeometry height="216" width="820" x="10" y="470" as="geometry" />
          </mxCell>
        </UserObject>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-26" parent="TEGk4Wffix7c8DNJ0GrP-25" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="-SharingService sharingService" vertex="1">
          <mxGeometry height="24" width="820" y="60" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-27" parent="TEGk4Wffix7c8DNJ0GrP-25" style="line;strokeWidth=1;fillColor=none;spacingLeft=3;spacingRight=3;rotatable=0;points=[];strokeColor=inherit;" vertex="1">
          <mxGeometry height="24" width="820" y="84" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-28" parent="TEGk4Wffix7c8DNJ0GrP-25" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+listShares(petId: string, user: CurrentUser) Promise&lt;ShareResponseDto[]&gt;" vertex="1">
          <mxGeometry height="24" width="820" y="108" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-29" parent="TEGk4Wffix7c8DNJ0GrP-25" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+grantOrUpdateShare(petId: string, dto: SharePetDto, user: CurrentUser) Promise&lt;ShareResponseDto&gt;" vertex="1">
          <mxGeometry height="24" width="820" y="132" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-30" parent="TEGk4Wffix7c8DNJ0GrP-25" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+revokeShare(petId: string, shareId: string, user: CurrentUser) Promise&lt;void&gt;" vertex="1">
          <mxGeometry height="24" width="820" y="156" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-31" parent="TEGk4Wffix7c8DNJ0GrP-25" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+getSharedWithMe(user: CurrentUser, query: PaginationQueryDto) Promise&lt;PaginatedSharedPetsDto&gt;" vertex="1">
          <mxGeometry height="24" width="820" y="180" as="geometry" />
        </mxCell>
        <UserObject label="&lt;b&gt;DevicesController&lt;/b&gt;" mermaidId="n:DevicesController" mermaidBaseStyle="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="&lt;b&gt;DevicesController&lt;/b&gt;" id="TEGk4Wffix7c8DNJ0GrP-32">
          <mxCell parent="6gsTI7zU0sBeZyYW56Pf-0" style="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" vertex="1">
            <mxGeometry height="240" width="844" x="2786" y="144" as="geometry" />
          </mxCell>
        </UserObject>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-33" parent="TEGk4Wffix7c8DNJ0GrP-32" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="-DevicesService devicesService" vertex="1">
          <mxGeometry height="24" width="844" y="60" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-34" parent="TEGk4Wffix7c8DNJ0GrP-32" style="line;strokeWidth=1;fillColor=none;spacingLeft=3;spacingRight=3;rotatable=0;points=[];strokeColor=inherit;" vertex="1">
          <mxGeometry height="24" width="844" y="84" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-35" parent="TEGk4Wffix7c8DNJ0GrP-32" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+createPairingCode(user: CurrentUser) Promise&lt;PairingCodeResponseDto&gt;" vertex="1">
          <mxGeometry height="24" width="844" y="108" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-36" parent="TEGk4Wffix7c8DNJ0GrP-32" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+listAvailableDevices(user: CurrentUser) Promise&lt;DeviceDto[]&gt;" vertex="1">
          <mxGeometry height="24" width="844" y="132" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-37" parent="TEGk4Wffix7c8DNJ0GrP-32" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+linkDevice(petId: string, dto: LinkDeviceDto, user: CurrentUser) Promise&lt;PetResponseDto&gt;" vertex="1">
          <mxGeometry height="24" width="844" y="156" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-38" parent="TEGk4Wffix7c8DNJ0GrP-32" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+unlinkDevice(petId: string, user: CurrentUser) Promise&lt;void&gt;" vertex="1">
          <mxGeometry height="24" width="844" y="180" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-39" parent="TEGk4Wffix7c8DNJ0GrP-32" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+createEmbedToken(dto: EmbedTokenRequestDto, user: CurrentUser) Promise&lt;EmbedTokenResponseDto&gt;" vertex="1">
          <mxGeometry height="24" width="844" y="204" as="geometry" />
        </mxCell>
        <UserObject label="&lt;b&gt;AuthService&lt;/b&gt;" mermaidId="n:AuthService" mermaidBaseStyle="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="&lt;b&gt;AuthService&lt;/b&gt;" id="TEGk4Wffix7c8DNJ0GrP-40">
          <mxCell parent="6gsTI7zU0sBeZyYW56Pf-0" style="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" vertex="1">
            <mxGeometry height="192" width="460" x="880" y="482" as="geometry" />
          </mxCell>
        </UserObject>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-41" parent="TEGk4Wffix7c8DNJ0GrP-40" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="-IUserRepository userRepository" vertex="1">
          <mxGeometry height="24" width="460" y="60" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-42" parent="TEGk4Wffix7c8DNJ0GrP-40" style="line;strokeWidth=1;fillColor=none;spacingLeft=3;spacingRight=3;rotatable=0;points=[];strokeColor=inherit;" vertex="1">
          <mxGeometry height="24" width="460" y="84" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-43" parent="TEGk4Wffix7c8DNJ0GrP-40" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+register(dto: RegisterDto) Promise&lt;AuthResponseDto&gt;" vertex="1">
          <mxGeometry height="24" width="460" y="108" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-44" parent="TEGk4Wffix7c8DNJ0GrP-40" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+login(dto: LoginDto) Promise&lt;AuthResponseDto&gt;" vertex="1">
          <mxGeometry height="24" width="460" y="132" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-45" parent="TEGk4Wffix7c8DNJ0GrP-40" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+validateUser(userId: string) Promise&lt;User&gt;" vertex="1">
          <mxGeometry height="24" width="460" y="156" as="geometry" />
        </mxCell>
        <UserObject label="&lt;b&gt;PetsService&lt;/b&gt;" mermaidId="n:PetsService" mermaidBaseStyle="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="&lt;b&gt;PetsService&lt;/b&gt;" id="TEGk4Wffix7c8DNJ0GrP-46">
          <mxCell parent="6gsTI7zU0sBeZyYW56Pf-0" style="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" vertex="1">
            <mxGeometry height="264" width="688" x="1824" y="446" as="geometry" />
          </mxCell>
        </UserObject>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-47" parent="TEGk4Wffix7c8DNJ0GrP-46" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="-IPetRepository petRepository" vertex="1">
          <mxGeometry height="24" width="688" y="60" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-48" parent="TEGk4Wffix7c8DNJ0GrP-46" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="-SharingService sharingService" vertex="1">
          <mxGeometry height="24" width="688" y="84" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-49" parent="TEGk4Wffix7c8DNJ0GrP-46" style="line;strokeWidth=1;fillColor=none;spacingLeft=3;spacingRight=3;rotatable=0;points=[];strokeColor=inherit;" vertex="1">
          <mxGeometry height="24" width="688" y="108" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-50" parent="TEGk4Wffix7c8DNJ0GrP-46" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+findAllForUser(userId: string, query: PaginationQueryDto) Promise&lt;PaginatedPetsDto&gt;" vertex="1">
          <mxGeometry height="24" width="688" y="132" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-51" parent="TEGk4Wffix7c8DNJ0GrP-46" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+findOneAuthorized(petId: string, userId: string) Promise&lt;PetResponseDto&gt;" vertex="1">
          <mxGeometry height="24" width="688" y="156" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-52" parent="TEGk4Wffix7c8DNJ0GrP-46" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+create(dto: CreatePetDto, ownerId: string) Promise&lt;PetResponseDto&gt;" vertex="1">
          <mxGeometry height="24" width="688" y="180" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-53" parent="TEGk4Wffix7c8DNJ0GrP-46" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+update(petId: string, dto: UpdatePetDto, actorId: string) Promise&lt;PetResponseDto&gt;" vertex="1">
          <mxGeometry height="24" width="688" y="204" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-54" parent="TEGk4Wffix7c8DNJ0GrP-46" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+remove(petId: string, actorId: string) Promise&lt;void&gt;" vertex="1">
          <mxGeometry height="24" width="688" y="228" as="geometry" />
        </mxCell>
        <UserObject label="&lt;b&gt;SharingService&lt;/b&gt;" mermaidId="n:SharingService" mermaidBaseStyle="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="&lt;b&gt;SharingService&lt;/b&gt;" id="TEGk4Wffix7c8DNJ0GrP-55">
          <mxCell parent="6gsTI7zU0sBeZyYW56Pf-0" style="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" vertex="1">
            <mxGeometry height="288" width="850" x="1431" y="772" as="geometry" />
          </mxCell>
        </UserObject>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-56" parent="TEGk4Wffix7c8DNJ0GrP-55" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="-ISharingRepository sharingRepository" vertex="1">
          <mxGeometry height="24" width="850" y="60" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-57" parent="TEGk4Wffix7c8DNJ0GrP-55" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="-IPetRepository petRepository" vertex="1">
          <mxGeometry height="24" width="850" y="84" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-58" parent="TEGk4Wffix7c8DNJ0GrP-55" style="line;strokeWidth=1;fillColor=none;spacingLeft=3;spacingRight=3;rotatable=0;points=[];strokeColor=inherit;" vertex="1">
          <mxGeometry height="24" width="850" y="108" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-59" parent="TEGk4Wffix7c8DNJ0GrP-55" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+grantOrUpdateShare(petId: string, ownerId: string, dto: SharePetDto) Promise&lt;ShareResponseDto&gt;" vertex="1">
          <mxGeometry height="24" width="850" y="132" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-60" parent="TEGk4Wffix7c8DNJ0GrP-55" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+revokeShare(petId: string, shareId: string, ownerId: string) Promise&lt;void&gt;" vertex="1">
          <mxGeometry height="24" width="850" y="156" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-61" parent="TEGk4Wffix7c8DNJ0GrP-55" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+listSharesForPet(petId: string, ownerId: string) Promise&lt;ShareResponseDto[]&gt;" vertex="1">
          <mxGeometry height="24" width="850" y="180" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-62" parent="TEGk4Wffix7c8DNJ0GrP-55" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+listSharedPetsForGuest(guestUserId: string, query: PaginationQueryDto) Promise&lt;PaginatedSharedPetsDto&gt;" vertex="1">
          <mxGeometry height="24" width="850" y="204" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-63" parent="TEGk4Wffix7c8DNJ0GrP-55" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+assertPermission(petId: string, userId: string, requiredPermission: PermisoAccion) Promise&lt;void&gt;" vertex="1">
          <mxGeometry height="24" width="850" y="228" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-64" parent="TEGk4Wffix7c8DNJ0GrP-55" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+getAuthorizedDeviceIds(userId: string, petId?: string) Promise&lt;string[]&gt;" vertex="1">
          <mxGeometry height="24" width="850" y="252" as="geometry" />
        </mxCell>
        <UserObject label="&lt;b&gt;DevicesService&lt;/b&gt;" mermaidId="n:DevicesService" mermaidBaseStyle="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="&lt;b&gt;DevicesService&lt;/b&gt;" id="TEGk4Wffix7c8DNJ0GrP-65">
          <mxCell parent="6gsTI7zU0sBeZyYW56Pf-0" style="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" vertex="1">
            <mxGeometry height="288" width="710" x="2654" y="434" as="geometry" />
          </mxCell>
        </UserObject>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-66" parent="TEGk4Wffix7c8DNJ0GrP-65" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="-IPetRepository petRepository" vertex="1">
          <mxGeometry height="24" width="710" y="60" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-67" parent="TEGk4Wffix7c8DNJ0GrP-65" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="-SharingService sharingService" vertex="1">
          <mxGeometry height="24" width="710" y="84" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-68" parent="TEGk4Wffix7c8DNJ0GrP-65" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="-OvenbirdService ovenbirdService" vertex="1">
          <mxGeometry height="24" width="710" y="108" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-69" parent="TEGk4Wffix7c8DNJ0GrP-65" style="line;strokeWidth=1;fillColor=none;spacingLeft=3;spacingRight=3;rotatable=0;points=[];strokeColor=inherit;" vertex="1">
          <mxGeometry height="24" width="710" y="132" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-70" parent="TEGk4Wffix7c8DNJ0GrP-65" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+createPairingCode(userId: string) Promise&lt;PairingCodeResponseDto&gt;" vertex="1">
          <mxGeometry height="24" width="710" y="156" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-71" parent="TEGk4Wffix7c8DNJ0GrP-65" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+listAvailableDevices(userId: string) Promise&lt;DeviceDto[]&gt;" vertex="1">
          <mxGeometry height="24" width="710" y="180" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-72" parent="TEGk4Wffix7c8DNJ0GrP-65" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+linkDevice(petId: string, dto: LinkDeviceDto, actorId: string) Promise&lt;PetResponseDto&gt;" vertex="1">
          <mxGeometry height="24" width="710" y="204" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-73" parent="TEGk4Wffix7c8DNJ0GrP-65" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+unlinkDevice(petId: string, actorId: string) Promise&lt;void&gt;" vertex="1">
          <mxGeometry height="24" width="710" y="228" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-74" parent="TEGk4Wffix7c8DNJ0GrP-65" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+issueEmbedToken(userId: string, petId?: string) Promise&lt;EmbedTokenResponseDto&gt;" vertex="1">
          <mxGeometry height="24" width="710" y="252" as="geometry" />
        </mxCell>
        <UserObject label="&lt;b&gt;OvenbirdService&lt;/b&gt;" mermaidId="n:OvenbirdService" mermaidBaseStyle="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="&lt;b&gt;OvenbirdService&lt;/b&gt;" id="TEGk4Wffix7c8DNJ0GrP-75">
          <mxCell parent="6gsTI7zU0sBeZyYW56Pf-0" style="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" vertex="1">
            <mxGeometry height="216" width="625" x="2920" y="808" as="geometry" />
          </mxCell>
        </UserObject>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-76" parent="TEGk4Wffix7c8DNJ0GrP-75" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="-OvenbirdClient sdkClient" vertex="1">
          <mxGeometry height="24" width="625" y="60" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-77" parent="TEGk4Wffix7c8DNJ0GrP-75" style="line;strokeWidth=1;fillColor=none;spacingLeft=3;spacingRight=3;rotatable=0;points=[];strokeColor=inherit;" vertex="1">
          <mxGeometry height="24" width="625" y="84" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-78" parent="TEGk4Wffix7c8DNJ0GrP-75" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+createPairingCode() Promise&lt;PairingCodeResponseDto&gt;" vertex="1">
          <mxGeometry height="24" width="625" y="108" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-79" parent="TEGk4Wffix7c8DNJ0GrP-75" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+listDevices() Promise&lt;DeviceDto[]&gt;" vertex="1">
          <mxGeometry height="24" width="625" y="132" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-80" parent="TEGk4Wffix7c8DNJ0GrP-75" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+createEmbedToken(deviceIds: string[]) Promise&lt;EmbedTokenResponseDto&gt;" vertex="1">
          <mxGeometry height="24" width="625" y="156" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-81" parent="TEGk4Wffix7c8DNJ0GrP-75" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="-mapSdkError(err: unknown) HttpException" vertex="1">
          <mxGeometry height="24" width="625" y="180" as="geometry" />
        </mxCell>
        <UserObject label="&lt;b&gt;IUserRepository&lt;/b&gt;" mermaidId="n:IUserRepository" mermaidBaseStyle="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=72;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;spacingTop=24;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="&lt;b&gt;IUserRepository&lt;/b&gt;" id="TEGk4Wffix7c8DNJ0GrP-82">
          <mxCell parent="6gsTI7zU0sBeZyYW56Pf-0" style="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=72;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;spacingTop=24;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" vertex="1">
            <mxGeometry height="192" width="385" x="917" y="820" as="geometry" />
          </mxCell>
        </UserObject>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-83" parent="TEGk4Wffix7c8DNJ0GrP-82" style="text;html=1;strokeColor=none;fillColor=none;align=center;verticalAlign=middle;fontSize=16;movable=0;resizable=0;rotatable=0;points=[];fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="«interface»" vertex="1">
          <mxGeometry height="24" width="385" y="12" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-84" parent="TEGk4Wffix7c8DNJ0GrP-82" style="line;strokeWidth=1;fillColor=none;spacingLeft=3;spacingRight=3;rotatable=0;points=[];strokeColor=inherit;" vertex="1">
          <mxGeometry height="24" width="385" y="84" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-85" parent="TEGk4Wffix7c8DNJ0GrP-82" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+findById(id: string) Promise&lt;User&gt;" vertex="1">
          <mxGeometry height="24" width="385" y="108" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-86" parent="TEGk4Wffix7c8DNJ0GrP-82" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+findByEmail(email: string) Promise&lt;User&gt;" vertex="1">
          <mxGeometry height="24" width="385" y="132" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-87" parent="TEGk4Wffix7c8DNJ0GrP-82" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+create(user: User) Promise&lt;User&gt;" vertex="1">
          <mxGeometry height="24" width="385" y="156" as="geometry" />
        </mxCell>
        <UserObject label="&lt;b&gt;IPetRepository&lt;/b&gt;" mermaidId="n:IPetRepository" mermaidBaseStyle="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=72;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;spacingTop=24;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="&lt;b&gt;IPetRepository&lt;/b&gt;" id="TEGk4Wffix7c8DNJ0GrP-88">
          <mxCell parent="6gsTI7zU0sBeZyYW56Pf-0" style="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=72;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;spacingTop=24;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" vertex="1">
            <mxGeometry height="264" width="654" x="2449" y="1122" as="geometry" />
          </mxCell>
        </UserObject>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-89" parent="TEGk4Wffix7c8DNJ0GrP-88" style="text;html=1;strokeColor=none;fillColor=none;align=center;verticalAlign=middle;fontSize=16;movable=0;resizable=0;rotatable=0;points=[];fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="«interface»" vertex="1">
          <mxGeometry height="24" width="654" y="12" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-90" parent="TEGk4Wffix7c8DNJ0GrP-88" style="line;strokeWidth=1;fillColor=none;spacingLeft=3;spacingRight=3;rotatable=0;points=[];strokeColor=inherit;" vertex="1">
          <mxGeometry height="24" width="654" y="84" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-91" parent="TEGk4Wffix7c8DNJ0GrP-88" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+findById(id: string) Promise&lt;Pet&gt;" vertex="1">
          <mxGeometry height="24" width="654" y="108" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-92" parent="TEGk4Wffix7c8DNJ0GrP-88" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+findManyByOwner(ownerId: string, skip: number, take: number) Promise&lt;Pet[]&gt;" vertex="1">
          <mxGeometry height="24" width="654" y="132" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-93" parent="TEGk4Wffix7c8DNJ0GrP-88" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+countByOwner(ownerId: string) Promise&lt;number&gt;" vertex="1">
          <mxGeometry height="24" width="654" y="156" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-94" parent="TEGk4Wffix7c8DNJ0GrP-88" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+create(pet: Pet) Promise&lt;Pet&gt;" vertex="1">
          <mxGeometry height="24" width="654" y="180" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-95" parent="TEGk4Wffix7c8DNJ0GrP-88" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+update(pet: Pet) Promise&lt;Pet&gt;" vertex="1">
          <mxGeometry height="24" width="654" y="204" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-96" parent="TEGk4Wffix7c8DNJ0GrP-88" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+delete(id: string) Promise&lt;void&gt;" vertex="1">
          <mxGeometry height="24" width="654" y="228" as="geometry" />
        </mxCell>
        <UserObject label="&lt;b&gt;ISharingRepository&lt;/b&gt;" mermaidId="n:ISharingRepository" mermaidBaseStyle="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=72;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;spacingTop=24;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="&lt;b&gt;ISharingRepository&lt;/b&gt;" id="TEGk4Wffix7c8DNJ0GrP-97">
          <mxCell parent="6gsTI7zU0sBeZyYW56Pf-0" style="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=72;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;spacingTop=24;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" vertex="1">
            <mxGeometry height="288" width="741" x="1530" y="1110" as="geometry" />
          </mxCell>
        </UserObject>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-98" parent="TEGk4Wffix7c8DNJ0GrP-97" style="text;html=1;strokeColor=none;fillColor=none;align=center;verticalAlign=middle;fontSize=16;movable=0;resizable=0;rotatable=0;points=[];fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="«interface»" vertex="1">
          <mxGeometry height="24" width="741" y="12" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-99" parent="TEGk4Wffix7c8DNJ0GrP-97" style="line;strokeWidth=1;fillColor=none;spacingLeft=3;spacingRight=3;rotatable=0;points=[];strokeColor=inherit;" vertex="1">
          <mxGeometry height="24" width="741" y="84" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-100" parent="TEGk4Wffix7c8DNJ0GrP-97" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+findById(shareId: string) Promise&lt;AccesoCompartido&gt;" vertex="1">
          <mxGeometry height="24" width="741" y="108" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-101" parent="TEGk4Wffix7c8DNJ0GrP-97" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+findActiveByPetAndUser(petId: string, userId: string) Promise&lt;AccesoCompartido&gt;" vertex="1">
          <mxGeometry height="24" width="741" y="132" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-102" parent="TEGk4Wffix7c8DNJ0GrP-97" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+findAllByPet(petId: string) Promise&lt;AccesoCompartido[]&gt;" vertex="1">
          <mxGeometry height="24" width="741" y="156" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-103" parent="TEGk4Wffix7c8DNJ0GrP-97" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+findAllByGuest(userId: string, skip: number, take: number) Promise&lt;AccesoCompartido[]&gt;" vertex="1">
          <mxGeometry height="24" width="741" y="180" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-104" parent="TEGk4Wffix7c8DNJ0GrP-97" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+countByGuest(userId: string) Promise&lt;number&gt;" vertex="1">
          <mxGeometry height="24" width="741" y="204" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-105" parent="TEGk4Wffix7c8DNJ0GrP-97" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+save(share: AccesoCompartido) Promise&lt;AccesoCompartido&gt;" vertex="1">
          <mxGeometry height="24" width="741" y="228" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-106" parent="TEGk4Wffix7c8DNJ0GrP-97" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+delete(shareId: string) Promise&lt;void&gt;" vertex="1">
          <mxGeometry height="24" width="741" y="252" as="geometry" />
        </mxCell>
        <UserObject label="&lt;b&gt;SharePetDto&lt;/b&gt;" mermaidId="n:SharePetDto" mermaidBaseStyle="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="&lt;b&gt;SharePetDto&lt;/b&gt;" id="TEGk4Wffix7c8DNJ0GrP-107">
          <mxCell parent="6gsTI7zU0sBeZyYW56Pf-0" style="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" vertex="1">
            <mxGeometry height="168" width="211" x="572" y="1170" as="geometry" />
          </mxCell>
        </UserObject>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-108" parent="TEGk4Wffix7c8DNJ0GrP-107" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+string targetUserId" vertex="1">
          <mxGeometry height="24" width="211" y="60" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-109" parent="TEGk4Wffix7c8DNJ0GrP-107" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+RolAcceso role" vertex="1">
          <mxGeometry height="24" width="211" y="84" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-110" parent="TEGk4Wffix7c8DNJ0GrP-107" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+string expiresAt" vertex="1">
          <mxGeometry height="24" width="211" y="108" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-111" parent="TEGk4Wffix7c8DNJ0GrP-107" style="line;strokeWidth=1;fillColor=none;spacingLeft=3;spacingRight=3;rotatable=0;points=[];strokeColor=inherit;" vertex="1">
          <mxGeometry height="24" width="211" y="132" as="geometry" />
        </mxCell>
        <UserObject label="&lt;b&gt;ShareResponseDto&lt;/b&gt;" mermaidId="n:ShareResponseDto" mermaidBaseStyle="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="&lt;b&gt;ShareResponseDto&lt;/b&gt;" id="TEGk4Wffix7c8DNJ0GrP-112">
          <mxCell parent="6gsTI7zU0sBeZyYW56Pf-0" style="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" vertex="1">
            <mxGeometry height="264" width="224" x="298" y="1122" as="geometry" />
          </mxCell>
        </UserObject>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-113" parent="TEGk4Wffix7c8DNJ0GrP-112" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+string id" vertex="1">
          <mxGeometry height="24" width="224" y="60" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-114" parent="TEGk4Wffix7c8DNJ0GrP-112" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+string mascotaId" vertex="1">
          <mxGeometry height="24" width="224" y="84" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-115" parent="TEGk4Wffix7c8DNJ0GrP-112" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+string usuarioId" vertex="1">
          <mxGeometry height="24" width="224" y="108" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-116" parent="TEGk4Wffix7c8DNJ0GrP-112" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+RolAcceso rol" vertex="1">
          <mxGeometry height="24" width="224" y="132" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-117" parent="TEGk4Wffix7c8DNJ0GrP-112" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+string otorgadoEn" vertex="1">
          <mxGeometry height="24" width="224" y="156" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-118" parent="TEGk4Wffix7c8DNJ0GrP-112" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+string expiraEn" vertex="1">
          <mxGeometry height="24" width="224" y="180" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-119" parent="TEGk4Wffix7c8DNJ0GrP-112" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+boolean vigente" vertex="1">
          <mxGeometry height="24" width="224" y="204" as="geometry" />
        </mxCell>
        <mxCell id="TEGk4Wffix7c8DNJ0GrP-120" parent="TEGk4Wffix7c8DNJ0GrP-112" style="line;strokeWidth=1;fillColor=none;spacingLeft=3;spacingRight=3;rotatable=0;points=[];strokeColor=inherit;" vertex="1">
          <mxGeometry height="24" width="224" y="228" as="geometry" />
        </mxCell>
        <UserObject label="" mermaidId="e:AuthModule-&gt;AuthController#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=1;exitY=0.61;entryX=0.5;entryY=0;" mermaidBaseValue="" id="TEGk4Wffix7c8DNJ0GrP-121">
          <mxCell edge="1" parent="6gsTI7zU0sBeZyYW56Pf-0" source="TEGk4Wffix7c8DNJ0GrP-2" style="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=1;exitY=0.61;entryX=0.5;entryY=0;" target="TEGk4Wffix7c8DNJ0GrP-12">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="1639" y="119" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:AuthModule-&gt;AuthService#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0;exitY=0.6;entryX=0.08;entryY=0;" mermaidBaseValue="" id="TEGk4Wffix7c8DNJ0GrP-122">
          <mxCell edge="1" parent="6gsTI7zU0sBeZyYW56Pf-0" source="TEGk4Wffix7c8DNJ0GrP-2" style="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0;exitY=0.6;entryX=0.08;entryY=0;" target="TEGk4Wffix7c8DNJ0GrP-40">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="775" y="119" />
                <mxPoint x="775" y="264" />
                <mxPoint x="775" y="409" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:PetsModule-&gt;PetsController#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=1;exitY=0.71;entryX=0.5;entryY=0;" mermaidBaseValue="" id="TEGk4Wffix7c8DNJ0GrP-123">
          <mxCell edge="1" parent="6gsTI7zU0sBeZyYW56Pf-0" source="TEGk4Wffix7c8DNJ0GrP-4" style="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=1;exitY=0.71;entryX=0.5;entryY=0;" target="TEGk4Wffix7c8DNJ0GrP-17">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="2362" y="119" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:PetsModule-&gt;PetsService#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0;exitY=0.71;entryX=0.28;entryY=0;" mermaidBaseValue="" id="TEGk4Wffix7c8DNJ0GrP-124">
          <mxCell edge="1" parent="6gsTI7zU0sBeZyYW56Pf-0" source="TEGk4Wffix7c8DNJ0GrP-4" style="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0;exitY=0.71;entryX=0.28;entryY=0;" target="TEGk4Wffix7c8DNJ0GrP-46">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="1974" y="119" />
                <mxPoint x="1974" y="264" />
                <mxPoint x="1974" y="409" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:SharingModule-&gt;SharingController#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0;exitY=0.63;entryX=0.5;entryY=0;" mermaidBaseValue="" id="TEGk4Wffix7c8DNJ0GrP-125">
          <mxCell edge="1" parent="6gsTI7zU0sBeZyYW56Pf-0" source="TEGk4Wffix7c8DNJ0GrP-6" style="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0;exitY=0.63;entryX=0.5;entryY=0;" target="TEGk4Wffix7c8DNJ0GrP-25">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="420" y="409" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:SharingModule-&gt;SharingService#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0.92;exitY=1;entryX=0.12;entryY=0;" mermaidBaseValue="" id="TEGk4Wffix7c8DNJ0GrP-126">
          <mxCell edge="1" parent="6gsTI7zU0sBeZyYW56Pf-0" source="TEGk4Wffix7c8DNJ0GrP-6" style="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0.92;exitY=1;entryX=0.12;entryY=0;" target="TEGk4Wffix7c8DNJ0GrP-55">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="1475" y="409" />
                <mxPoint x="1475" y="578" />
                <mxPoint x="1475" y="747" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:DevicesModule-&gt;DevicesController#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=1;exitY=0.76;entryX=0.5;entryY=0;" mermaidBaseValue="" id="TEGk4Wffix7c8DNJ0GrP-127">
          <mxCell edge="1" parent="6gsTI7zU0sBeZyYW56Pf-0" source="TEGk4Wffix7c8DNJ0GrP-8" style="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=1;exitY=0.76;entryX=0.5;entryY=0;" target="TEGk4Wffix7c8DNJ0GrP-32">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="3208" y="119" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:DevicesModule-&gt;DevicesService#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0;exitY=0.7;entryX=0.19;entryY=0;" mermaidBaseValue="" id="TEGk4Wffix7c8DNJ0GrP-128">
          <mxCell edge="1" parent="6gsTI7zU0sBeZyYW56Pf-0" source="TEGk4Wffix7c8DNJ0GrP-8" style="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0;exitY=0.7;entryX=0.19;entryY=0;" target="TEGk4Wffix7c8DNJ0GrP-65">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="2751" y="119" />
                <mxPoint x="2751" y="264" />
                <mxPoint x="2751" y="409" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:OvenbirdModule-&gt;OvenbirdService#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0.5428571428571428;exitY=0;entryX=0.5096;entryY=1;curved=1;exitX=0.54;exitY=0;entryX=0.51;entryY=1;" mermaidBaseValue="" id="TEGk4Wffix7c8DNJ0GrP-129">
          <mxCell edge="1" parent="6gsTI7zU0sBeZyYW56Pf-0" source="TEGk4Wffix7c8DNJ0GrP-10" style="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0.54;exitY=0;entryX=0.51;entryY=1;" target="TEGk4Wffix7c8DNJ0GrP-75">
            <mxGeometry relative="1" as="geometry">
              <mxPoint as="offset" />
              <Array as="points">
                <mxPoint x="3245" y="1118" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:AuthController-&gt;AuthService#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0.12;exitY=1;entryX=0.77;entryY=0;" mermaidBaseValue="" id="TEGk4Wffix7c8DNJ0GrP-130">
          <mxCell edge="1" parent="6gsTI7zU0sBeZyYW56Pf-0" source="TEGk4Wffix7c8DNJ0GrP-12" style="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0.12;exitY=1;entryX=0.77;entryY=0;" target="TEGk4Wffix7c8DNJ0GrP-40">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="1333" y="409" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:PetsController-&gt;PetsService#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=0.72;entryY=0;" mermaidBaseValue="" id="TEGk4Wffix7c8DNJ0GrP-131">
          <mxCell edge="1" parent="6gsTI7zU0sBeZyYW56Pf-0" source="TEGk4Wffix7c8DNJ0GrP-17" style="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=0.72;entryY=0;" target="TEGk4Wffix7c8DNJ0GrP-46">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="2362" y="409" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:SharingController-&gt;SharingService#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=1;exitY=0.76;entryX=0.31;entryY=0;" mermaidBaseValue="" id="TEGk4Wffix7c8DNJ0GrP-132">
          <mxCell edge="1" parent="6gsTI7zU0sBeZyYW56Pf-0" source="TEGk4Wffix7c8DNJ0GrP-25" style="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=1;exitY=0.76;entryX=0.31;entryY=0;" target="TEGk4Wffix7c8DNJ0GrP-55">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="1665" y="747" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:DevicesController-&gt;DevicesService#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=0.74;entryY=0;" mermaidBaseValue="" id="TEGk4Wffix7c8DNJ0GrP-133">
          <mxCell edge="1" parent="6gsTI7zU0sBeZyYW56Pf-0" source="TEGk4Wffix7c8DNJ0GrP-32" style="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=0.74;entryY=0;" target="TEGk4Wffix7c8DNJ0GrP-65">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="3208" y="409" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:AuthService-&gt;IUserRepository#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=0.5;entryY=0;" mermaidBaseValue="" id="TEGk4Wffix7c8DNJ0GrP-134">
          <mxCell edge="1" parent="6gsTI7zU0sBeZyYW56Pf-0" source="TEGk4Wffix7c8DNJ0GrP-40" style="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=0.5;entryY=0;" target="TEGk4Wffix7c8DNJ0GrP-82">
            <mxGeometry relative="1" as="geometry">
              <Array as="points" />
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:PetsService-&gt;IPetRepository#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0.95;exitY=1;entryX=0.25;entryY=0;" mermaidBaseValue="" id="TEGk4Wffix7c8DNJ0GrP-135">
          <mxCell edge="1" parent="6gsTI7zU0sBeZyYW56Pf-0" source="TEGk4Wffix7c8DNJ0GrP-46" style="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0.95;exitY=1;entryX=0.25;entryY=0;" target="TEGk4Wffix7c8DNJ0GrP-88">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="2567" y="747" />
                <mxPoint x="2567" y="916" />
                <mxPoint x="2567" y="1085" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:PetsService-&gt;SharingService#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0.16;exitY=1;entryX=0.51;entryY=0;" mermaidBaseValue="" id="TEGk4Wffix7c8DNJ0GrP-136">
          <mxCell edge="1" parent="6gsTI7zU0sBeZyYW56Pf-0" source="TEGk4Wffix7c8DNJ0GrP-46" style="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0.16;exitY=1;entryX=0.51;entryY=0;" target="TEGk4Wffix7c8DNJ0GrP-55">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="1866" y="747" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:SharingService-&gt;ISharingRepository#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0.54;exitY=1;entryX=0.5;entryY=0;" mermaidBaseValue="" id="TEGk4Wffix7c8DNJ0GrP-137">
          <mxCell edge="1" parent="6gsTI7zU0sBeZyYW56Pf-0" source="TEGk4Wffix7c8DNJ0GrP-55" style="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0.54;exitY=1;entryX=0.5;entryY=0;" target="TEGk4Wffix7c8DNJ0GrP-97">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="1901" y="1085" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:SharingService-&gt;IPetRepository#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=1;exitY=0.82;entryX=0.35;entryY=0;" mermaidBaseValue="" id="TEGk4Wffix7c8DNJ0GrP-138">
          <mxCell edge="1" parent="6gsTI7zU0sBeZyYW56Pf-0" source="TEGk4Wffix7c8DNJ0GrP-55" style="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=1;exitY=0.82;entryX=0.35;entryY=0;" target="TEGk4Wffix7c8DNJ0GrP-88">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="2648" y="1085" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:DevicesService-&gt;IPetRepository#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0.28;exitY=1;entryX=0.56;entryY=0;" mermaidBaseValue="" id="TEGk4Wffix7c8DNJ0GrP-139">
          <mxCell edge="1" parent="6gsTI7zU0sBeZyYW56Pf-0" source="TEGk4Wffix7c8DNJ0GrP-65" style="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0.28;exitY=1;entryX=0.56;entryY=0;" target="TEGk4Wffix7c8DNJ0GrP-88">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="2826" y="747" />
                <mxPoint x="2826" y="916" />
                <mxPoint x="2826" y="1085" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:DevicesService-&gt;SharingService#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0;exitY=0.78;entryX=0.91;entryY=0;" mermaidBaseValue="" id="TEGk4Wffix7c8DNJ0GrP-140">
          <mxCell edge="1" parent="6gsTI7zU0sBeZyYW56Pf-0" source="TEGk4Wffix7c8DNJ0GrP-65" style="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0;exitY=0.78;entryX=0.91;entryY=0;" target="TEGk4Wffix7c8DNJ0GrP-55">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="2264" y="747" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:DevicesService-&gt;OvenbirdService#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0.77;exitY=1;entryX=0.5;entryY=0;" mermaidBaseValue="" id="TEGk4Wffix7c8DNJ0GrP-141">
          <mxCell edge="1" parent="6gsTI7zU0sBeZyYW56Pf-0" source="TEGk4Wffix7c8DNJ0GrP-65" style="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0.77;exitY=1;entryX=0.5;entryY=0;" target="TEGk4Wffix7c8DNJ0GrP-75">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="3233" y="747" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:OvenbirdService-&gt;OvenbirdModule#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0.4904;exitY=1;entryX=0.45714285714285713;entryY=0;curved=1;exitX=0.49;exitY=1;entryX=0.46;entryY=0;" mermaidBaseValue="" id="TEGk4Wffix7c8DNJ0GrP-142">
          <mxCell edge="1" parent="6gsTI7zU0sBeZyYW56Pf-0" source="TEGk4Wffix7c8DNJ0GrP-75" style="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0.49;exitY=1;entryX=0.46;entryY=0;" target="TEGk4Wffix7c8DNJ0GrP-10">
            <mxGeometry relative="1" as="geometry">
              <mxPoint as="offset" />
              <Array as="points">
                <mxPoint x="3221" y="1118" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:SharingController-&gt;SharePetDto#0" mermaidBaseStyle="curved=1;dashed=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0.6;exitY=1;entryX=0.21;entryY=0;" mermaidBaseValue="" id="TEGk4Wffix7c8DNJ0GrP-143">
          <mxCell edge="1" parent="6gsTI7zU0sBeZyYW56Pf-0" source="TEGk4Wffix7c8DNJ0GrP-25" style="curved=1;dashed=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0.6;exitY=1;entryX=0.21;entryY=0;fixDash=1;" target="TEGk4Wffix7c8DNJ0GrP-107">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="554" y="747" />
                <mxPoint x="554" y="916" />
                <mxPoint x="554" y="1085" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:SharingController-&gt;ShareResponseDto#0" mermaidBaseStyle="curved=1;dashed=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0.48;exitY=1;entryX=0.46;entryY=0;" mermaidBaseValue="" id="TEGk4Wffix7c8DNJ0GrP-144">
          <mxCell edge="1" parent="6gsTI7zU0sBeZyYW56Pf-0" source="TEGk4Wffix7c8DNJ0GrP-25" style="curved=1;dashed=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0.48;exitY=1;entryX=0.46;entryY=0;fixDash=1;" target="TEGk4Wffix7c8DNJ0GrP-112">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="400" y="747" />
                <mxPoint x="400" y="916" />
                <mxPoint x="400" y="1085" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:SharingService-&gt;SharePetDto#0" mermaidBaseStyle="curved=1;dashed=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0;exitY=0.95;entryX=1;entryY=0.33;" mermaidBaseValue="" id="TEGk4Wffix7c8DNJ0GrP-145">
          <mxCell edge="1" parent="6gsTI7zU0sBeZyYW56Pf-0" source="TEGk4Wffix7c8DNJ0GrP-55" style="curved=1;dashed=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0;exitY=0.95;entryX=1;entryY=0.33;fixDash=1;" target="TEGk4Wffix7c8DNJ0GrP-107">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="1301" y="1085" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:SharingService-&gt;ShareResponseDto#0" mermaidBaseStyle="curved=1;dashed=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0;exitY=0.69;entryX=0.93;entryY=0;" mermaidBaseValue="" id="TEGk4Wffix7c8DNJ0GrP-146">
          <mxCell edge="1" parent="6gsTI7zU0sBeZyYW56Pf-0" source="TEGk4Wffix7c8DNJ0GrP-55" style="curved=1;dashed=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0;exitY=0.69;entryX=0.93;entryY=0;fixDash=1;" target="TEGk4Wffix7c8DNJ0GrP-112">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="534" y="1085" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
      </root>
    </mxGraphModel>
  </diagram>
</mxfile>

```

## 3. Notas de implementación en NestJS
* **Servicios sin estado (*stateless*):** Los servicios registrados como *providers* en los módulos son *singletons* por defecto; el contexto del usuario autenticado llega en cada petición (p. ej., extraído de la solicitud autenticada), nunca guardado en propiedades de instancia.
* **Contratos de repositorio intercambiables:** Las interfaces `IUserRepository`, `IPetRepository` e `ISharingRepository` permiten cambiar el motor de persistencia sin modificar los servicios de negocio, y facilitan pruebas unitarias con Jest inyectando implementaciones simuladas/mocks.
* **Política de roles y expiración en `SharingService`:** Centraliza la evaluación de `OWNER`, `EDITOR` y `VIEWER`, junto con la comprobación de `revocado` y `expiraEn`, reutilizándose desde `PetsService` y `DevicesService` para no duplicar reglas de autorización.