# Diagrama de Clases para el Backend NestJS — Grupo 6

## 1. Propósito
Definir la estructura orientada a objetos y modular del backend en **NestJS**, organizada por dominios (autenticación, mascotas, compartir y roles, dispositivos e integración con Ovenbird IoT Cloud), con DTOs validados, servicios inyectables y contratos de persistencia intercambiables.

## 2. Diagrama de clases (Mermaid)

```drawio
<mxfile>
  <diagram id="9rPRuxU5_yY8sEqETOs5" name="Página-1">
    <mxGraphModel dx="2" dy="1" grid="0" gridSize="10" guides="1" tooltips="0" connect="0" arrows="0" fold="0" page="0" pageScale="1" pageWidth="827" pageHeight="1169" math="0" shadow="0">
      <root>
        <mxCell id="qWmak95r7CCmazVdKMWD-0" />
        <mxCell id="qWmak95r7CCmazVdKMWD-1" parent="qWmak95r7CCmazVdKMWD-0" />
        <UserObject label="" mermaidData="{&#xa;  &quot;data&quot;: &quot;classDiagram\r\n    direction TB\r\n\r\n    %% --- PIPELINE TRANSVERSAL ---\r\n    class CorrelationLoggerMiddleware {\r\n        +use(req: Request, res: Response, next: NextFunction) void\r\n    }\r\n\r\n    class PetRoleGuard {\r\n        -PetShareService petShareService\r\n        -Reflector reflector\r\n        +canActivate(context: ExecutionContext) Promise~boolean~\r\n    }\r\n\r\n    class SdkErrorInterceptor {\r\n        +intercept(context: ExecutionContext, next: CallHandler) Observable~any~\r\n    }\r\n\r\n    class ResponseAuditInterceptor {\r\n        +intercept(context: ExecutionContext, next: CallHandler) Observable~any~\r\n    }\r\n\r\n    %% --- CONTROLLERS ---\r\n    class AuthController {\r\n        -AuthService authService\r\n        +register(dto: RegisterDTO) Promise~UserResponseDTO~\r\n        +login(username: string, password: string) Promise~UserResponseDTO~\r\n    }\r\n\r\n    class PetController {\r\n        -PetService petService\r\n        -PetShareService petShareService\r\n        +listPets(username: string, query: PaginationDTO) Promise~PaginatedPetsDTO~\r\n        +getPet(petId: string, username: string) Promise~PetResponseDTO~\r\n        +createPet(username: string, dto: CreatePetDTO) Promise~PetResponseDTO~\r\n        +updatePet(petId: string, dto: UpdatePetDTO) Promise~PetResponseDTO~\r\n        +deletePet(petId: string) Promise~void~\r\n        +sharePet(petId: string, ownerUsername: string, dto: SharePetDTO) Promise~PetShareResponseDTO~\r\n        +revokeShare(petId: string, targetUsername: string) Promise~void~\r\n    }\r\n\r\n    class DeviceController {\r\n        -DeviceService deviceService\r\n        +createPairingCode(username: string) Promise~PairingCodeDTO~\r\n        +listDevices(username: string) Promise~DeviceListDTO~\r\n        +linkDevice(petId: string, dto: LinkDeviceDTO) Promise~PetResponseDTO~\r\n        +unlinkDevice(petId: string) Promise~void~\r\n        +createEmbedToken(username: string) Promise~EmbedTokenDTO~\r\n    }\r\n\r\n    %% --- SERVICES ---\r\n    class AuthService {\r\n        -IUserRepository userRepo\r\n        +register(dto: RegisterDTO) Promise~UserResponseDTO~\r\n        +login(username: string, password: string) Promise~UserResponseDTO~\r\n    }\r\n\r\n    class PetService {\r\n        -IPetRepository petRepo\r\n        -IPetShareRepository shareRepo\r\n        +findAccessibleByUser(username: string, page: number, limit: number) Promise~PaginatedPetsDTO~\r\n        +findById(petId: string) Promise~Pet~\r\n        +create(ownerUsername: string, dto: CreatePetDTO) Promise~Pet~\r\n        +update(petId: string, dto: UpdatePetDTO) Promise~Pet~\r\n        +delete(petId: string) Promise~void~\r\n    }\r\n\r\n    class PetShareService {\r\n        -IPetShareRepository shareRepo\r\n        -IPetRepository petRepo\r\n        +sharePet(petId: string, ownerUsername: string, dto: SharePetDTO) Promise~PetShare~\r\n        +revokeShare(petId: string, targetUsername: string) Promise~void~\r\n        +hasPermission(username: string, petId: string, requiredRole: PetRole) Promise~boolean~\r\n    }\r\n\r\n    class DeviceService {\r\n        -IPetRepository petRepo\r\n        -IPetShareRepository shareRepo\r\n        -IOvenbirdGateway ovenbirdGateway\r\n        +createPairingCode(username: string) Promise~PairingCodeDTO~\r\n        +listUserDevices(username: string) Promise~DeviceListDTO~\r\n        +linkToPet(petId: string, deviceId: string) Promise~Pet~\r\n        +unlinkFromPet(petId: string) Promise~void~\r\n        +issueEmbedToken(username: string) Promise~EmbedTokenDTO~\r\n    }\r\n\r\n    %% --- DTOS ---\r\n    class RegisterDTO {\r\n        +string username\r\n        +string password\r\n    }\r\n\r\n    class UserResponseDTO {\r\n        +string username\r\n    }\r\n\r\n    class PaginationDTO {\r\n        +number page\r\n        +number limit\r\n    }\r\n\r\n    class CreatePetDTO {\r\n        +string name\r\n        +string species\r\n        +string breed\r\n    }\r\n\r\n    class UpdatePetDTO {\r\n        +string name\r\n        +string species\r\n        +string breed\r\n    }\r\n\r\n    class PetResponseDTO {\r\n        +string id\r\n        +string name\r\n        +string species\r\n        +string ownerUsername\r\n        +string deviceId\r\n        +string role\r\n    }\r\n\r\n    class PaginatedPetsDTO {\r\n        +PetResponseDTO[] data\r\n        +number page\r\n        +number limit\r\n        +number total\r\n    }\r\n\r\n    class SharePetDTO {\r\n        +string targetUsername\r\n        +PetRole role\r\n        +Date expiresAt\r\n    }\r\n\r\n    class PetShareResponseDTO {\r\n        +string petId\r\n        +string targetUsername\r\n        +PetRole role\r\n        +Date expiresAt\r\n    }\r\n\r\n    class LinkDeviceDTO {\r\n        +string deviceId\r\n    }\r\n\r\n    class PairingCodeDTO {\r\n        +string code\r\n        +Date expiresAt\r\n    }\r\n\r\n    class DeviceListDTO {\r\n        +Device[] data\r\n    }\r\n\r\n    class EmbedTokenDTO {\r\n        +string token\r\n        +Date expiresAt\r\n    }\r\n\r\n    %% --- INTERFACES Y ADAPTADORES ---\r\n    class IUserRepository {\r\n        &lt;&lt;interface&gt;&gt;\r\n        +findByUsername(username: string) Promise~User~\r\n        +create(user: User) Promise~User~\r\n    }\r\n\r\n    class IPetRepository {\r\n        &lt;&lt;interface&gt;&gt;\r\n        +findById(id: string) Promise~Pet~\r\n        +findByIds(ids: string[]) Promise~Pet[]~\r\n        +create(pet: Pet) Promise~Pet~\r\n        +update(id: string, data: Partial~Pet~) Promise~Pet~\r\n        +delete(id: string) Promise~void~\r\n    }\r\n\r\n    class IPetShareRepository {\r\n        &lt;&lt;interface&gt;&gt;\r\n        +findByPetAndUser(petId: string, username: string) Promise~PetShare~\r\n        +findActiveSharesForUser(username: string, now: Date) Promise~PetShare[]~\r\n        +upsert(share: PetShare) Promise~PetShare~\r\n        +remove(petId: string, username: string) Promise~void~\r\n    }\r\n\r\n    class IOvenbirdGateway {\r\n        &lt;&lt;interface&gt;&gt;\r\n        +createPairingCode() Promise~PairingCodeDTO~\r\n        +listTenantDevices() Promise~Device[]~\r\n        +createEmbedToken(deviceIds: string[], ttlSeconds: number) Promise~EmbedTokenDTO~\r\n    }\r\n\r\n    class UserStorageAdapter\r\n    class PetStorageAdapter\r\n    class PetShareStorageAdapter\r\n    class OvenbirdSdkAdapter {\r\n        -OvenbirdClient ovenbirdClient\r\n    }\r\n\r\n    %% --- RELACIONES ---\r\n    CorrelationLoggerMiddleware ..&gt; AuthController\r\n    CorrelationLoggerMiddleware ..&gt; PetController\r\n    CorrelationLoggerMiddleware ..&gt; DeviceController\r\n\r\n    PetRoleGuard --&gt; PetShareService\r\n    PetRoleGuard ..&gt; PetController\r\n    PetRoleGuard ..&gt; DeviceController\r\n\r\n    SdkErrorInterceptor ..&gt; AuthController\r\n    SdkErrorInterceptor ..&gt; PetController\r\n    SdkErrorInterceptor ..&gt; DeviceController\r\n    ResponseAuditInterceptor ..&gt; PetController\r\n\r\n    AuthController --&gt; AuthService\r\n    PetController --&gt; PetService\r\n    PetController --&gt; PetShareService\r\n    DeviceController --&gt; DeviceService\r\n\r\n    AuthService --&gt; IUserRepository\r\n    PetService --&gt; IPetRepository\r\n    PetService --&gt; IPetShareRepository\r\n    PetShareService --&gt; IPetShareRepository\r\n    PetShareService --&gt; IPetRepository\r\n    DeviceService --&gt; IPetRepository\r\n    DeviceService --&gt; IPetShareRepository\r\n    DeviceService --&gt; IOvenbirdGateway\r\n\r\n    UserStorageAdapter ..|&gt; IUserRepository\r\n    PetStorageAdapter ..|&gt; IPetRepository\r\n    PetShareStorageAdapter ..|&gt; IPetShareRepository\r\n    OvenbirdSdkAdapter ..|&gt; IOvenbirdGateway\r\n\r\n    AuthController ..&gt; RegisterDTO\r\n    AuthController ..&gt; UserResponseDTO\r\n    PetController ..&gt; PaginationDTO\r\n    PetController ..&gt; CreatePetDTO\r\n    PetController ..&gt; UpdatePetDTO\r\n    PetController ..&gt; SharePetDTO\r\n    PetController ..&gt; PetResponseDTO\r\n    PetController ..&gt; PaginatedPetsDTO\r\n    PetController ..&gt; PetShareResponseDTO\r\n    DeviceController ..&gt; LinkDeviceDTO\r\n    DeviceController ..&gt; PairingCodeDTO\r\n    DeviceController ..&gt; DeviceListDTO\r\n    DeviceController ..&gt; EmbedTokenDTO&quot;,&#xa;  &quot;config&quot;: null&#xa;}" id="qt-pMNHjRBGGLzZW90tv-0">
          <mxCell connectable="0" parent="qWmak95r7CCmazVdKMWD-1" style="group;transparentBounds=1;editIcon=1;lockedGroup=0;groupPadding=10;" vertex="1">
            <mxGeometry as="geometry" />
          </mxCell>
        </UserObject>
        <UserObject label="&lt;b&gt;CorrelationLoggerMiddleware&lt;/b&gt;" mermaidId="n:CorrelationLoggerMiddleware" mermaidBaseStyle="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="&lt;b&gt;CorrelationLoggerMiddleware&lt;/b&gt;" id="qWmak95r7CCmazVdKMWD-2">
          <mxCell parent="qt-pMNHjRBGGLzZW90tv-0" style="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" vertex="1">
            <mxGeometry height="120" width="557" x="2502" y="34" as="geometry" />
          </mxCell>
        </UserObject>
        <mxCell id="qWmak95r7CCmazVdKMWD-3" parent="qWmak95r7CCmazVdKMWD-2" style="line;strokeWidth=1;fillColor=none;spacingLeft=3;spacingRight=3;rotatable=0;points=[];strokeColor=inherit;" vertex="1">
          <mxGeometry height="24" width="557" y="60" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-4" parent="qWmak95r7CCmazVdKMWD-2" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+use(req: Request, res: Response, next: NextFunction) void" vertex="1">
          <mxGeometry height="24" width="557" y="84" as="geometry" />
        </mxCell>
        <UserObject label="&lt;b&gt;PetRoleGuard&lt;/b&gt;" mermaidId="n:PetRoleGuard" mermaidBaseStyle="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="&lt;b&gt;PetRoleGuard&lt;/b&gt;" id="qWmak95r7CCmazVdKMWD-5">
          <mxCell parent="qt-pMNHjRBGGLzZW90tv-0" style="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" vertex="1">
            <mxGeometry height="168" width="504" x="3121" y="10" as="geometry" />
          </mxCell>
        </UserObject>
        <mxCell id="qWmak95r7CCmazVdKMWD-6" parent="qWmak95r7CCmazVdKMWD-5" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="-PetShareService petShareService" vertex="1">
          <mxGeometry height="24" width="504" y="60" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-7" parent="qWmak95r7CCmazVdKMWD-5" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="-Reflector reflector" vertex="1">
          <mxGeometry height="24" width="504" y="84" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-8" parent="qWmak95r7CCmazVdKMWD-5" style="line;strokeWidth=1;fillColor=none;spacingLeft=3;spacingRight=3;rotatable=0;points=[];strokeColor=inherit;" vertex="1">
          <mxGeometry height="24" width="504" y="108" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-9" parent="qWmak95r7CCmazVdKMWD-5" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+canActivate(context: ExecutionContext) Promise&lt;boolean&gt;" vertex="1">
          <mxGeometry height="24" width="504" y="132" as="geometry" />
        </mxCell>
        <UserObject label="&lt;b&gt;SdkErrorInterceptor&lt;/b&gt;" mermaidId="n:SdkErrorInterceptor" mermaidBaseStyle="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="&lt;b&gt;SdkErrorInterceptor&lt;/b&gt;" id="qWmak95r7CCmazVdKMWD-10">
          <mxCell parent="qt-pMNHjRBGGLzZW90tv-0" style="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" vertex="1">
            <mxGeometry height="120" width="637" x="3876" y="34" as="geometry" />
          </mxCell>
        </UserObject>
        <mxCell id="qWmak95r7CCmazVdKMWD-11" parent="qWmak95r7CCmazVdKMWD-10" style="line;strokeWidth=1;fillColor=none;spacingLeft=3;spacingRight=3;rotatable=0;points=[];strokeColor=inherit;" vertex="1">
          <mxGeometry height="24" width="637" y="60" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-12" parent="qWmak95r7CCmazVdKMWD-10" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+intercept(context: ExecutionContext, next: CallHandler) Observable&lt;any&gt;" vertex="1">
          <mxGeometry height="24" width="637" y="84" as="geometry" />
        </mxCell>
        <UserObject label="&lt;b&gt;ResponseAuditInterceptor&lt;/b&gt;" mermaidId="n:ResponseAuditInterceptor" mermaidBaseStyle="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="&lt;b&gt;ResponseAuditInterceptor&lt;/b&gt;" id="qWmak95r7CCmazVdKMWD-13">
          <mxCell parent="qt-pMNHjRBGGLzZW90tv-0" style="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" vertex="1">
            <mxGeometry height="120" width="658" x="5432" y="34" as="geometry" />
          </mxCell>
        </UserObject>
        <mxCell id="qWmak95r7CCmazVdKMWD-14" parent="qWmak95r7CCmazVdKMWD-13" style="line;strokeWidth=1;fillColor=none;spacingLeft=3;spacingRight=3;rotatable=0;points=[];strokeColor=inherit;" vertex="1">
          <mxGeometry height="24" width="658" y="60" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-15" parent="qWmak95r7CCmazVdKMWD-13" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+intercept(context: ExecutionContext, next: CallHandler) Observable&lt;any&gt;" vertex="1">
          <mxGeometry height="24" width="658" y="84" as="geometry" />
        </mxCell>
        <UserObject label="&lt;b&gt;AuthController&lt;/b&gt;" mermaidId="n:AuthController" mermaidBaseStyle="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="&lt;b&gt;AuthController&lt;/b&gt;" id="qWmak95r7CCmazVdKMWD-16">
          <mxCell parent="qt-pMNHjRBGGLzZW90tv-0" style="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" vertex="1">
            <mxGeometry height="168" width="583" x="2295" y="300" as="geometry" />
          </mxCell>
        </UserObject>
        <mxCell id="qWmak95r7CCmazVdKMWD-17" parent="qWmak95r7CCmazVdKMWD-16" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="-AuthService authService" vertex="1">
          <mxGeometry height="24" width="583" y="60" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-18" parent="qWmak95r7CCmazVdKMWD-16" style="line;strokeWidth=1;fillColor=none;spacingLeft=3;spacingRight=3;rotatable=0;points=[];strokeColor=inherit;" vertex="1">
          <mxGeometry height="24" width="583" y="84" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-19" parent="qWmak95r7CCmazVdKMWD-16" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+register(dto: RegisterDTO) Promise&lt;UserResponseDTO&gt;" vertex="1">
          <mxGeometry height="24" width="583" y="108" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-20" parent="qWmak95r7CCmazVdKMWD-16" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+login(username: string, password: string) Promise&lt;UserResponseDTO&gt;" vertex="1">
          <mxGeometry height="24" width="583" y="132" as="geometry" />
        </mxCell>
        <UserObject label="&lt;b&gt;PetController&lt;/b&gt;" mermaidId="n:PetController" mermaidBaseStyle="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="&lt;b&gt;PetController&lt;/b&gt;" id="qWmak95r7CCmazVdKMWD-21">
          <mxCell parent="qt-pMNHjRBGGLzZW90tv-0" style="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" vertex="1">
            <mxGeometry height="312" width="791" x="3207" y="228" as="geometry" />
          </mxCell>
        </UserObject>
        <mxCell id="qWmak95r7CCmazVdKMWD-22" parent="qWmak95r7CCmazVdKMWD-21" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="-PetService petService" vertex="1">
          <mxGeometry height="24" width="791" y="60" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-23" parent="qWmak95r7CCmazVdKMWD-21" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="-PetShareService petShareService" vertex="1">
          <mxGeometry height="24" width="791" y="84" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-24" parent="qWmak95r7CCmazVdKMWD-21" style="line;strokeWidth=1;fillColor=none;spacingLeft=3;spacingRight=3;rotatable=0;points=[];strokeColor=inherit;" vertex="1">
          <mxGeometry height="24" width="791" y="108" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-25" parent="qWmak95r7CCmazVdKMWD-21" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+listPets(username: string, query: PaginationDTO) Promise&lt;PaginatedPetsDTO&gt;" vertex="1">
          <mxGeometry height="24" width="791" y="132" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-26" parent="qWmak95r7CCmazVdKMWD-21" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+getPet(petId: string, username: string) Promise&lt;PetResponseDTO&gt;" vertex="1">
          <mxGeometry height="24" width="791" y="156" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-27" parent="qWmak95r7CCmazVdKMWD-21" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+createPet(username: string, dto: CreatePetDTO) Promise&lt;PetResponseDTO&gt;" vertex="1">
          <mxGeometry height="24" width="791" y="180" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-28" parent="qWmak95r7CCmazVdKMWD-21" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+updatePet(petId: string, dto: UpdatePetDTO) Promise&lt;PetResponseDTO&gt;" vertex="1">
          <mxGeometry height="24" width="791" y="204" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-29" parent="qWmak95r7CCmazVdKMWD-21" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+deletePet(petId: string) Promise&lt;void&gt;" vertex="1">
          <mxGeometry height="24" width="791" y="228" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-30" parent="qWmak95r7CCmazVdKMWD-21" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+sharePet(petId: string, ownerUsername: string, dto: SharePetDTO) Promise&lt;PetShareResponseDTO&gt;" vertex="1">
          <mxGeometry height="24" width="791" y="252" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-31" parent="qWmak95r7CCmazVdKMWD-21" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+revokeShare(petId: string, targetUsername: string) Promise&lt;void&gt;" vertex="1">
          <mxGeometry height="24" width="791" y="276" as="geometry" />
        </mxCell>
        <UserObject label="&lt;b&gt;DeviceController&lt;/b&gt;" mermaidId="n:DeviceController" mermaidBaseStyle="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="&lt;b&gt;DeviceController&lt;/b&gt;" id="qWmak95r7CCmazVdKMWD-32">
          <mxCell parent="qt-pMNHjRBGGLzZW90tv-0" style="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" vertex="1">
            <mxGeometry height="240" width="613" x="5484" y="264" as="geometry" />
          </mxCell>
        </UserObject>
        <mxCell id="qWmak95r7CCmazVdKMWD-33" parent="qWmak95r7CCmazVdKMWD-32" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="-DeviceService deviceService" vertex="1">
          <mxGeometry height="24" width="613" y="60" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-34" parent="qWmak95r7CCmazVdKMWD-32" style="line;strokeWidth=1;fillColor=none;spacingLeft=3;spacingRight=3;rotatable=0;points=[];strokeColor=inherit;" vertex="1">
          <mxGeometry height="24" width="613" y="84" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-35" parent="qWmak95r7CCmazVdKMWD-32" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+createPairingCode(username: string) Promise&lt;PairingCodeDTO&gt;" vertex="1">
          <mxGeometry height="24" width="613" y="108" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-36" parent="qWmak95r7CCmazVdKMWD-32" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+listDevices(username: string) Promise&lt;DeviceListDTO&gt;" vertex="1">
          <mxGeometry height="24" width="613" y="132" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-37" parent="qWmak95r7CCmazVdKMWD-32" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+linkDevice(petId: string, dto: LinkDeviceDTO) Promise&lt;PetResponseDTO&gt;" vertex="1">
          <mxGeometry height="24" width="613" y="156" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-38" parent="qWmak95r7CCmazVdKMWD-32" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+unlinkDevice(petId: string) Promise&lt;void&gt;" vertex="1">
          <mxGeometry height="24" width="613" y="180" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-39" parent="qWmak95r7CCmazVdKMWD-32" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+createEmbedToken(username: string) Promise&lt;EmbedTokenDTO&gt;" vertex="1">
          <mxGeometry height="24" width="613" y="204" as="geometry" />
        </mxCell>
        <UserObject label="&lt;b&gt;AuthService&lt;/b&gt;" mermaidId="n:AuthService" mermaidBaseStyle="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="&lt;b&gt;AuthService&lt;/b&gt;" id="qWmak95r7CCmazVdKMWD-40">
          <mxCell parent="qt-pMNHjRBGGLzZW90tv-0" style="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" vertex="1">
            <mxGeometry height="168" width="573" x="10" y="650" as="geometry" />
          </mxCell>
        </UserObject>
        <mxCell id="qWmak95r7CCmazVdKMWD-41" parent="qWmak95r7CCmazVdKMWD-40" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="-IUserRepository userRepo" vertex="1">
          <mxGeometry height="24" width="573" y="60" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-42" parent="qWmak95r7CCmazVdKMWD-40" style="line;strokeWidth=1;fillColor=none;spacingLeft=3;spacingRight=3;rotatable=0;points=[];strokeColor=inherit;" vertex="1">
          <mxGeometry height="24" width="573" y="84" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-43" parent="qWmak95r7CCmazVdKMWD-40" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+register(dto: RegisterDTO) Promise&lt;UserResponseDTO&gt;" vertex="1">
          <mxGeometry height="24" width="573" y="108" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-44" parent="qWmak95r7CCmazVdKMWD-40" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+login(username: string, password: string) Promise&lt;UserResponseDTO&gt;" vertex="1">
          <mxGeometry height="24" width="573" y="132" as="geometry" />
        </mxCell>
        <UserObject label="&lt;b&gt;PetService&lt;/b&gt;" mermaidId="n:PetService" mermaidBaseStyle="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="&lt;b&gt;PetService&lt;/b&gt;" id="qWmak95r7CCmazVdKMWD-45">
          <mxCell parent="qt-pMNHjRBGGLzZW90tv-0" style="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" vertex="1">
            <mxGeometry height="264" width="777" x="858" y="602" as="geometry" />
          </mxCell>
        </UserObject>
        <mxCell id="qWmak95r7CCmazVdKMWD-46" parent="qWmak95r7CCmazVdKMWD-45" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="-IPetRepository petRepo" vertex="1">
          <mxGeometry height="24" width="777" y="60" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-47" parent="qWmak95r7CCmazVdKMWD-45" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="-IPetShareRepository shareRepo" vertex="1">
          <mxGeometry height="24" width="777" y="84" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-48" parent="qWmak95r7CCmazVdKMWD-45" style="line;strokeWidth=1;fillColor=none;spacingLeft=3;spacingRight=3;rotatable=0;points=[];strokeColor=inherit;" vertex="1">
          <mxGeometry height="24" width="777" y="108" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-49" parent="qWmak95r7CCmazVdKMWD-45" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+findAccessibleByUser(username: string, page: number, limit: number) Promise&lt;PaginatedPetsDTO&gt;" vertex="1">
          <mxGeometry height="24" width="777" y="132" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-50" parent="qWmak95r7CCmazVdKMWD-45" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+findById(petId: string) Promise&lt;Pet&gt;" vertex="1">
          <mxGeometry height="24" width="777" y="156" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-51" parent="qWmak95r7CCmazVdKMWD-45" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+create(ownerUsername: string, dto: CreatePetDTO) Promise&lt;Pet&gt;" vertex="1">
          <mxGeometry height="24" width="777" y="180" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-52" parent="qWmak95r7CCmazVdKMWD-45" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+update(petId: string, dto: UpdatePetDTO) Promise&lt;Pet&gt;" vertex="1">
          <mxGeometry height="24" width="777" y="204" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-53" parent="qWmak95r7CCmazVdKMWD-45" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+delete(petId: string) Promise&lt;void&gt;" vertex="1">
          <mxGeometry height="24" width="777" y="228" as="geometry" />
        </mxCell>
        <UserObject label="&lt;b&gt;PetShareService&lt;/b&gt;" mermaidId="n:PetShareService" mermaidBaseStyle="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="&lt;b&gt;PetShareService&lt;/b&gt;" id="qWmak95r7CCmazVdKMWD-54">
          <mxCell parent="qt-pMNHjRBGGLzZW90tv-0" style="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" vertex="1">
            <mxGeometry height="216" width="722" x="1684" y="626" as="geometry" />
          </mxCell>
        </UserObject>
        <mxCell id="qWmak95r7CCmazVdKMWD-55" parent="qWmak95r7CCmazVdKMWD-54" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="-IPetShareRepository shareRepo" vertex="1">
          <mxGeometry height="24" width="722" y="60" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-56" parent="qWmak95r7CCmazVdKMWD-54" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="-IPetRepository petRepo" vertex="1">
          <mxGeometry height="24" width="722" y="84" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-57" parent="qWmak95r7CCmazVdKMWD-54" style="line;strokeWidth=1;fillColor=none;spacingLeft=3;spacingRight=3;rotatable=0;points=[];strokeColor=inherit;" vertex="1">
          <mxGeometry height="24" width="722" y="108" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-58" parent="qWmak95r7CCmazVdKMWD-54" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+sharePet(petId: string, ownerUsername: string, dto: SharePetDTO) Promise&lt;PetShare&gt;" vertex="1">
          <mxGeometry height="24" width="722" y="132" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-59" parent="qWmak95r7CCmazVdKMWD-54" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+revokeShare(petId: string, targetUsername: string) Promise&lt;void&gt;" vertex="1">
          <mxGeometry height="24" width="722" y="156" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-60" parent="qWmak95r7CCmazVdKMWD-54" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+hasPermission(username: string, petId: string, requiredRole: PetRole) Promise&lt;boolean&gt;" vertex="1">
          <mxGeometry height="24" width="722" y="180" as="geometry" />
        </mxCell>
        <UserObject label="&lt;b&gt;DeviceService&lt;/b&gt;" mermaidId="n:DeviceService" mermaidBaseStyle="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="&lt;b&gt;DeviceService&lt;/b&gt;" id="qWmak95r7CCmazVdKMWD-61">
          <mxCell parent="qt-pMNHjRBGGLzZW90tv-0" style="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" vertex="1">
            <mxGeometry height="288" width="536" x="6125" y="590" as="geometry" />
          </mxCell>
        </UserObject>
        <mxCell id="qWmak95r7CCmazVdKMWD-62" parent="qWmak95r7CCmazVdKMWD-61" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="-IPetRepository petRepo" vertex="1">
          <mxGeometry height="24" width="536" y="60" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-63" parent="qWmak95r7CCmazVdKMWD-61" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="-IPetShareRepository shareRepo" vertex="1">
          <mxGeometry height="24" width="536" y="84" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-64" parent="qWmak95r7CCmazVdKMWD-61" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="-IOvenbirdGateway ovenbirdGateway" vertex="1">
          <mxGeometry height="24" width="536" y="108" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-65" parent="qWmak95r7CCmazVdKMWD-61" style="line;strokeWidth=1;fillColor=none;spacingLeft=3;spacingRight=3;rotatable=0;points=[];strokeColor=inherit;" vertex="1">
          <mxGeometry height="24" width="536" y="132" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-66" parent="qWmak95r7CCmazVdKMWD-61" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+createPairingCode(username: string) Promise&lt;PairingCodeDTO&gt;" vertex="1">
          <mxGeometry height="24" width="536" y="156" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-67" parent="qWmak95r7CCmazVdKMWD-61" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+listUserDevices(username: string) Promise&lt;DeviceListDTO&gt;" vertex="1">
          <mxGeometry height="24" width="536" y="180" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-68" parent="qWmak95r7CCmazVdKMWD-61" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+linkToPet(petId: string, deviceId: string) Promise&lt;Pet&gt;" vertex="1">
          <mxGeometry height="24" width="536" y="204" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-69" parent="qWmak95r7CCmazVdKMWD-61" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+unlinkFromPet(petId: string) Promise&lt;void&gt;" vertex="1">
          <mxGeometry height="24" width="536" y="228" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-70" parent="qWmak95r7CCmazVdKMWD-61" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+issueEmbedToken(username: string) Promise&lt;EmbedTokenDTO&gt;" vertex="1">
          <mxGeometry height="24" width="536" y="252" as="geometry" />
        </mxCell>
        <UserObject label="&lt;b&gt;RegisterDTO&lt;/b&gt;" mermaidId="n:RegisterDTO" mermaidBaseStyle="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="&lt;b&gt;RegisterDTO&lt;/b&gt;" id="qWmak95r7CCmazVdKMWD-71">
          <mxCell parent="qt-pMNHjRBGGLzZW90tv-0" style="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" vertex="1">
            <mxGeometry height="144" width="191" x="2456" y="662" as="geometry" />
          </mxCell>
        </UserObject>
        <mxCell id="qWmak95r7CCmazVdKMWD-72" parent="qWmak95r7CCmazVdKMWD-71" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+string username" vertex="1">
          <mxGeometry height="24" width="191" y="60" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-73" parent="qWmak95r7CCmazVdKMWD-71" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+string password" vertex="1">
          <mxGeometry height="24" width="191" y="84" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-74" parent="qWmak95r7CCmazVdKMWD-71" style="line;strokeWidth=1;fillColor=none;spacingLeft=3;spacingRight=3;rotatable=0;points=[];strokeColor=inherit;" vertex="1">
          <mxGeometry height="24" width="191" y="108" as="geometry" />
        </mxCell>
        <UserObject label="&lt;b&gt;UserResponseDTO&lt;/b&gt;" mermaidId="n:UserResponseDTO" mermaidBaseStyle="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="&lt;b&gt;UserResponseDTO&lt;/b&gt;" id="qWmak95r7CCmazVdKMWD-75">
          <mxCell parent="qt-pMNHjRBGGLzZW90tv-0" style="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" vertex="1">
            <mxGeometry height="120" width="210" x="2696" y="674" as="geometry" />
          </mxCell>
        </UserObject>
        <mxCell id="qWmak95r7CCmazVdKMWD-76" parent="qWmak95r7CCmazVdKMWD-75" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+string username" vertex="1">
          <mxGeometry height="24" width="210" y="60" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-77" parent="qWmak95r7CCmazVdKMWD-75" style="line;strokeWidth=1;fillColor=none;spacingLeft=3;spacingRight=3;rotatable=0;points=[];strokeColor=inherit;" vertex="1">
          <mxGeometry height="24" width="210" y="84" as="geometry" />
        </mxCell>
        <UserObject label="&lt;b&gt;PaginationDTO&lt;/b&gt;" mermaidId="n:PaginationDTO" mermaidBaseStyle="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="&lt;b&gt;PaginationDTO&lt;/b&gt;" id="qWmak95r7CCmazVdKMWD-78">
          <mxCell parent="qt-pMNHjRBGGLzZW90tv-0" style="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" vertex="1">
            <mxGeometry height="144" width="178" x="2956" y="662" as="geometry" />
          </mxCell>
        </UserObject>
        <mxCell id="qWmak95r7CCmazVdKMWD-79" parent="qWmak95r7CCmazVdKMWD-78" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+number page" vertex="1">
          <mxGeometry height="24" width="178" y="60" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-80" parent="qWmak95r7CCmazVdKMWD-78" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+number limit" vertex="1">
          <mxGeometry height="24" width="178" y="84" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-81" parent="qWmak95r7CCmazVdKMWD-78" style="line;strokeWidth=1;fillColor=none;spacingLeft=3;spacingRight=3;rotatable=0;points=[];strokeColor=inherit;" vertex="1">
          <mxGeometry height="24" width="178" y="108" as="geometry" />
        </mxCell>
        <UserObject label="&lt;b&gt;CreatePetDTO&lt;/b&gt;" mermaidId="n:CreatePetDTO" mermaidBaseStyle="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="&lt;b&gt;CreatePetDTO&lt;/b&gt;" id="qWmak95r7CCmazVdKMWD-82">
          <mxCell parent="qt-pMNHjRBGGLzZW90tv-0" style="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" vertex="1">
            <mxGeometry height="168" width="179" x="3184" y="650" as="geometry" />
          </mxCell>
        </UserObject>
        <mxCell id="qWmak95r7CCmazVdKMWD-83" parent="qWmak95r7CCmazVdKMWD-82" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+string name" vertex="1">
          <mxGeometry height="24" width="179" y="60" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-84" parent="qWmak95r7CCmazVdKMWD-82" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+string species" vertex="1">
          <mxGeometry height="24" width="179" y="84" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-85" parent="qWmak95r7CCmazVdKMWD-82" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+string breed" vertex="1">
          <mxGeometry height="24" width="179" y="108" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-86" parent="qWmak95r7CCmazVdKMWD-82" style="line;strokeWidth=1;fillColor=none;spacingLeft=3;spacingRight=3;rotatable=0;points=[];strokeColor=inherit;" vertex="1">
          <mxGeometry height="24" width="179" y="132" as="geometry" />
        </mxCell>
        <UserObject label="&lt;b&gt;UpdatePetDTO&lt;/b&gt;" mermaidId="n:UpdatePetDTO" mermaidBaseStyle="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="&lt;b&gt;UpdatePetDTO&lt;/b&gt;" id="qWmak95r7CCmazVdKMWD-87">
          <mxCell parent="qt-pMNHjRBGGLzZW90tv-0" style="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" vertex="1">
            <mxGeometry height="168" width="181" x="3497" y="650" as="geometry" />
          </mxCell>
        </UserObject>
        <mxCell id="qWmak95r7CCmazVdKMWD-88" parent="qWmak95r7CCmazVdKMWD-87" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+string name" vertex="1">
          <mxGeometry height="24" width="181" y="60" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-89" parent="qWmak95r7CCmazVdKMWD-87" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+string species" vertex="1">
          <mxGeometry height="24" width="181" y="84" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-90" parent="qWmak95r7CCmazVdKMWD-87" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+string breed" vertex="1">
          <mxGeometry height="24" width="181" y="108" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-91" parent="qWmak95r7CCmazVdKMWD-87" style="line;strokeWidth=1;fillColor=none;spacingLeft=3;spacingRight=3;rotatable=0;points=[];strokeColor=inherit;" vertex="1">
          <mxGeometry height="24" width="181" y="132" as="geometry" />
        </mxCell>
        <UserObject label="&lt;b&gt;PetResponseDTO&lt;/b&gt;" mermaidId="n:PetResponseDTO" mermaidBaseStyle="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="&lt;b&gt;PetResponseDTO&lt;/b&gt;" id="qWmak95r7CCmazVdKMWD-92">
          <mxCell parent="qt-pMNHjRBGGLzZW90tv-0" style="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" vertex="1">
            <mxGeometry height="240" width="252" x="3728" y="614" as="geometry" />
          </mxCell>
        </UserObject>
        <mxCell id="qWmak95r7CCmazVdKMWD-93" parent="qWmak95r7CCmazVdKMWD-92" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+string id" vertex="1">
          <mxGeometry height="24" width="252" y="60" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-94" parent="qWmak95r7CCmazVdKMWD-92" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+string name" vertex="1">
          <mxGeometry height="24" width="252" y="84" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-95" parent="qWmak95r7CCmazVdKMWD-92" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+string species" vertex="1">
          <mxGeometry height="24" width="252" y="108" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-96" parent="qWmak95r7CCmazVdKMWD-92" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+string ownerUsername" vertex="1">
          <mxGeometry height="24" width="252" y="132" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-97" parent="qWmak95r7CCmazVdKMWD-92" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+string deviceId" vertex="1">
          <mxGeometry height="24" width="252" y="156" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-98" parent="qWmak95r7CCmazVdKMWD-92" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+string role" vertex="1">
          <mxGeometry height="24" width="252" y="180" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-99" parent="qWmak95r7CCmazVdKMWD-92" style="line;strokeWidth=1;fillColor=none;spacingLeft=3;spacingRight=3;rotatable=0;points=[];strokeColor=inherit;" vertex="1">
          <mxGeometry height="24" width="252" y="204" as="geometry" />
        </mxCell>
        <UserObject label="&lt;b&gt;PaginatedPetsDTO&lt;/b&gt;" mermaidId="n:PaginatedPetsDTO" mermaidBaseStyle="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="&lt;b&gt;PaginatedPetsDTO&lt;/b&gt;" id="qWmak95r7CCmazVdKMWD-100">
          <mxCell parent="qt-pMNHjRBGGLzZW90tv-0" style="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" vertex="1">
            <mxGeometry height="192" width="264" x="4030" y="638" as="geometry" />
          </mxCell>
        </UserObject>
        <mxCell id="qWmak95r7CCmazVdKMWD-101" parent="qWmak95r7CCmazVdKMWD-100" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+PetResponseDTO[] data" vertex="1">
          <mxGeometry height="24" width="264" y="60" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-102" parent="qWmak95r7CCmazVdKMWD-100" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+number page" vertex="1">
          <mxGeometry height="24" width="264" y="84" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-103" parent="qWmak95r7CCmazVdKMWD-100" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+number limit" vertex="1">
          <mxGeometry height="24" width="264" y="108" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-104" parent="qWmak95r7CCmazVdKMWD-100" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+number total" vertex="1">
          <mxGeometry height="24" width="264" y="132" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-105" parent="qWmak95r7CCmazVdKMWD-100" style="line;strokeWidth=1;fillColor=none;spacingLeft=3;spacingRight=3;rotatable=0;points=[];strokeColor=inherit;" vertex="1">
          <mxGeometry height="24" width="264" y="156" as="geometry" />
        </mxCell>
        <UserObject label="&lt;b&gt;SharePetDTO&lt;/b&gt;" mermaidId="n:SharePetDTO" mermaidBaseStyle="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="&lt;b&gt;SharePetDTO&lt;/b&gt;" id="qWmak95r7CCmazVdKMWD-106">
          <mxCell parent="qt-pMNHjRBGGLzZW90tv-0" style="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" vertex="1">
            <mxGeometry height="168" width="239" x="4343" y="650" as="geometry" />
          </mxCell>
        </UserObject>
        <mxCell id="qWmak95r7CCmazVdKMWD-107" parent="qWmak95r7CCmazVdKMWD-106" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+string targetUsername" vertex="1">
          <mxGeometry height="24" width="239" y="60" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-108" parent="qWmak95r7CCmazVdKMWD-106" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+PetRole role" vertex="1">
          <mxGeometry height="24" width="239" y="84" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-109" parent="qWmak95r7CCmazVdKMWD-106" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+Date expiresAt" vertex="1">
          <mxGeometry height="24" width="239" y="108" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-110" parent="qWmak95r7CCmazVdKMWD-106" style="line;strokeWidth=1;fillColor=none;spacingLeft=3;spacingRight=3;rotatable=0;points=[];strokeColor=inherit;" vertex="1">
          <mxGeometry height="24" width="239" y="132" as="geometry" />
        </mxCell>
        <UserObject label="&lt;b&gt;PetShareResponseDTO&lt;/b&gt;" mermaidId="n:PetShareResponseDTO" mermaidBaseStyle="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="&lt;b&gt;PetShareResponseDTO&lt;/b&gt;" id="qWmak95r7CCmazVdKMWD-111">
          <mxCell parent="qt-pMNHjRBGGLzZW90tv-0" style="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" vertex="1">
            <mxGeometry height="192" width="272" x="4632" y="638" as="geometry" />
          </mxCell>
        </UserObject>
        <mxCell id="qWmak95r7CCmazVdKMWD-112" parent="qWmak95r7CCmazVdKMWD-111" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+string petId" vertex="1">
          <mxGeometry height="24" width="272" y="60" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-113" parent="qWmak95r7CCmazVdKMWD-111" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+string targetUsername" vertex="1">
          <mxGeometry height="24" width="272" y="84" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-114" parent="qWmak95r7CCmazVdKMWD-111" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+PetRole role" vertex="1">
          <mxGeometry height="24" width="272" y="108" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-115" parent="qWmak95r7CCmazVdKMWD-111" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+Date expiresAt" vertex="1">
          <mxGeometry height="24" width="272" y="132" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-116" parent="qWmak95r7CCmazVdKMWD-111" style="line;strokeWidth=1;fillColor=none;spacingLeft=3;spacingRight=3;rotatable=0;points=[];strokeColor=inherit;" vertex="1">
          <mxGeometry height="24" width="272" y="156" as="geometry" />
        </mxCell>
        <UserObject label="&lt;b&gt;LinkDeviceDTO&lt;/b&gt;" mermaidId="n:LinkDeviceDTO" mermaidBaseStyle="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="&lt;b&gt;LinkDeviceDTO&lt;/b&gt;" id="qWmak95r7CCmazVdKMWD-117">
          <mxCell parent="qt-pMNHjRBGGLzZW90tv-0" style="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" vertex="1">
            <mxGeometry height="120" width="191" x="4954" y="674" as="geometry" />
          </mxCell>
        </UserObject>
        <mxCell id="qWmak95r7CCmazVdKMWD-118" parent="qWmak95r7CCmazVdKMWD-117" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+string deviceId" vertex="1">
          <mxGeometry height="24" width="191" y="60" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-119" parent="qWmak95r7CCmazVdKMWD-117" style="line;strokeWidth=1;fillColor=none;spacingLeft=3;spacingRight=3;rotatable=0;points=[];strokeColor=inherit;" vertex="1">
          <mxGeometry height="24" width="191" y="84" as="geometry" />
        </mxCell>
        <UserObject label="&lt;b&gt;PairingCodeDTO&lt;/b&gt;" mermaidId="n:PairingCodeDTO" mermaidBaseStyle="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="&lt;b&gt;PairingCodeDTO&lt;/b&gt;" id="qWmak95r7CCmazVdKMWD-120">
          <mxCell parent="qt-pMNHjRBGGLzZW90tv-0" style="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" vertex="1">
            <mxGeometry height="144" width="195" x="5195" y="662" as="geometry" />
          </mxCell>
        </UserObject>
        <mxCell id="qWmak95r7CCmazVdKMWD-121" parent="qWmak95r7CCmazVdKMWD-120" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+string code" vertex="1">
          <mxGeometry height="24" width="195" y="60" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-122" parent="qWmak95r7CCmazVdKMWD-120" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+Date expiresAt" vertex="1">
          <mxGeometry height="24" width="195" y="84" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-123" parent="qWmak95r7CCmazVdKMWD-120" style="line;strokeWidth=1;fillColor=none;spacingLeft=3;spacingRight=3;rotatable=0;points=[];strokeColor=inherit;" vertex="1">
          <mxGeometry height="24" width="195" y="108" as="geometry" />
        </mxCell>
        <UserObject label="&lt;b&gt;DeviceListDTO&lt;/b&gt;" mermaidId="n:DeviceListDTO" mermaidBaseStyle="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="&lt;b&gt;DeviceListDTO&lt;/b&gt;" id="qWmak95r7CCmazVdKMWD-124">
          <mxCell parent="qt-pMNHjRBGGLzZW90tv-0" style="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" vertex="1">
            <mxGeometry height="120" width="180" x="5439" y="674" as="geometry" />
          </mxCell>
        </UserObject>
        <mxCell id="qWmak95r7CCmazVdKMWD-125" parent="qWmak95r7CCmazVdKMWD-124" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+Device[] data" vertex="1">
          <mxGeometry height="24" width="180" y="60" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-126" parent="qWmak95r7CCmazVdKMWD-124" style="line;strokeWidth=1;fillColor=none;spacingLeft=3;spacingRight=3;rotatable=0;points=[];strokeColor=inherit;" vertex="1">
          <mxGeometry height="24" width="180" y="84" as="geometry" />
        </mxCell>
        <UserObject label="&lt;b&gt;EmbedTokenDTO&lt;/b&gt;" mermaidId="n:EmbedTokenDTO" mermaidBaseStyle="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="&lt;b&gt;EmbedTokenDTO&lt;/b&gt;" id="qWmak95r7CCmazVdKMWD-127">
          <mxCell parent="qt-pMNHjRBGGLzZW90tv-0" style="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" vertex="1">
            <mxGeometry height="144" width="198" x="5669" y="662" as="geometry" />
          </mxCell>
        </UserObject>
        <mxCell id="qWmak95r7CCmazVdKMWD-128" parent="qWmak95r7CCmazVdKMWD-127" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+string token" vertex="1">
          <mxGeometry height="24" width="198" y="60" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-129" parent="qWmak95r7CCmazVdKMWD-127" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+Date expiresAt" vertex="1">
          <mxGeometry height="24" width="198" y="84" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-130" parent="qWmak95r7CCmazVdKMWD-127" style="line;strokeWidth=1;fillColor=none;spacingLeft=3;spacingRight=3;rotatable=0;points=[];strokeColor=inherit;" vertex="1">
          <mxGeometry height="24" width="198" y="108" as="geometry" />
        </mxCell>
        <UserObject label="&lt;b&gt;IUserRepository&lt;/b&gt;" mermaidId="n:IUserRepository" mermaidBaseStyle="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=72;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;spacingTop=24;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="&lt;b&gt;IUserRepository&lt;/b&gt;" id="qWmak95r7CCmazVdKMWD-131">
          <mxCell parent="qt-pMNHjRBGGLzZW90tv-0" style="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=72;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;spacingTop=24;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" vertex="1">
            <mxGeometry height="168" width="446" x="283" y="964" as="geometry" />
          </mxCell>
        </UserObject>
        <mxCell id="qWmak95r7CCmazVdKMWD-132" parent="qWmak95r7CCmazVdKMWD-131" style="text;html=1;strokeColor=none;fillColor=none;align=center;verticalAlign=middle;fontSize=16;movable=0;resizable=0;rotatable=0;points=[];fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="«interface»" vertex="1">
          <mxGeometry height="24" width="446" y="12" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-133" parent="qWmak95r7CCmazVdKMWD-131" style="line;strokeWidth=1;fillColor=none;spacingLeft=3;spacingRight=3;rotatable=0;points=[];strokeColor=inherit;" vertex="1">
          <mxGeometry height="24" width="446" y="84" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-134" parent="qWmak95r7CCmazVdKMWD-131" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+findByUsername(username: string) Promise&lt;User&gt;" vertex="1">
          <mxGeometry height="24" width="446" y="108" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-135" parent="qWmak95r7CCmazVdKMWD-131" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+create(user: User) Promise&lt;User&gt;" vertex="1">
          <mxGeometry height="24" width="446" y="132" as="geometry" />
        </mxCell>
        <UserObject label="&lt;b&gt;IPetRepository&lt;/b&gt;" mermaidId="n:IPetRepository" mermaidBaseStyle="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=72;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;spacingTop=24;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="&lt;b&gt;IPetRepository&lt;/b&gt;" id="qWmak95r7CCmazVdKMWD-136">
          <mxCell parent="qt-pMNHjRBGGLzZW90tv-0" style="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=72;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;spacingTop=24;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" vertex="1">
            <mxGeometry height="240" width="452" x="1716" y="928" as="geometry" />
          </mxCell>
        </UserObject>
        <mxCell id="qWmak95r7CCmazVdKMWD-137" parent="qWmak95r7CCmazVdKMWD-136" style="text;html=1;strokeColor=none;fillColor=none;align=center;verticalAlign=middle;fontSize=16;movable=0;resizable=0;rotatable=0;points=[];fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="«interface»" vertex="1">
          <mxGeometry height="24" width="452" y="12" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-138" parent="qWmak95r7CCmazVdKMWD-136" style="line;strokeWidth=1;fillColor=none;spacingLeft=3;spacingRight=3;rotatable=0;points=[];strokeColor=inherit;" vertex="1">
          <mxGeometry height="24" width="452" y="84" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-139" parent="qWmak95r7CCmazVdKMWD-136" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+findById(id: string) Promise&lt;Pet&gt;" vertex="1">
          <mxGeometry height="24" width="452" y="108" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-140" parent="qWmak95r7CCmazVdKMWD-136" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+findByIds(ids: string[]) Promise&lt;Pet[]&gt;" vertex="1">
          <mxGeometry height="24" width="452" y="132" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-141" parent="qWmak95r7CCmazVdKMWD-136" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+create(pet: Pet) Promise&lt;Pet&gt;" vertex="1">
          <mxGeometry height="24" width="452" y="156" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-142" parent="qWmak95r7CCmazVdKMWD-136" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+update(id: string, data: Partial&lt;Pet&gt;) Promise&lt;Pet&gt;" vertex="1">
          <mxGeometry height="24" width="452" y="180" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-143" parent="qWmak95r7CCmazVdKMWD-136" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+delete(id: string) Promise&lt;void&gt;" vertex="1">
          <mxGeometry height="24" width="452" y="204" as="geometry" />
        </mxCell>
        <UserObject label="&lt;b&gt;IPetShareRepository&lt;/b&gt;" mermaidId="n:IPetShareRepository" mermaidBaseStyle="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=72;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;spacingTop=24;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="&lt;b&gt;IPetShareRepository&lt;/b&gt;" id="qWmak95r7CCmazVdKMWD-144">
          <mxCell parent="qt-pMNHjRBGGLzZW90tv-0" style="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=72;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;spacingTop=24;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" vertex="1">
            <mxGeometry height="216" width="646" x="6258" y="940" as="geometry" />
          </mxCell>
        </UserObject>
        <mxCell id="qWmak95r7CCmazVdKMWD-145" parent="qWmak95r7CCmazVdKMWD-144" style="text;html=1;strokeColor=none;fillColor=none;align=center;verticalAlign=middle;fontSize=16;movable=0;resizable=0;rotatable=0;points=[];fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="«interface»" vertex="1">
          <mxGeometry height="24" width="646" y="12" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-146" parent="qWmak95r7CCmazVdKMWD-144" style="line;strokeWidth=1;fillColor=none;spacingLeft=3;spacingRight=3;rotatable=0;points=[];strokeColor=inherit;" vertex="1">
          <mxGeometry height="24" width="646" y="84" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-147" parent="qWmak95r7CCmazVdKMWD-144" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+findByPetAndUser(petId: string, username: string) Promise&lt;PetShare&gt;" vertex="1">
          <mxGeometry height="24" width="646" y="108" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-148" parent="qWmak95r7CCmazVdKMWD-144" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+findActiveSharesForUser(username: string, now: Date) Promise&lt;PetShare[]&gt;" vertex="1">
          <mxGeometry height="24" width="646" y="132" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-149" parent="qWmak95r7CCmazVdKMWD-144" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+upsert(share: PetShare) Promise&lt;PetShare&gt;" vertex="1">
          <mxGeometry height="24" width="646" y="156" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-150" parent="qWmak95r7CCmazVdKMWD-144" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+remove(petId: string, username: string) Promise&lt;void&gt;" vertex="1">
          <mxGeometry height="24" width="646" y="180" as="geometry" />
        </mxCell>
        <UserObject label="&lt;b&gt;IOvenbirdGateway&lt;/b&gt;" mermaidId="n:IOvenbirdGateway" mermaidBaseStyle="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=72;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;spacingTop=24;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="&lt;b&gt;IOvenbirdGateway&lt;/b&gt;" id="qWmak95r7CCmazVdKMWD-151">
          <mxCell parent="qt-pMNHjRBGGLzZW90tv-0" style="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=72;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;spacingTop=24;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" vertex="1">
            <mxGeometry height="192" width="722" x="6960" y="952" as="geometry" />
          </mxCell>
        </UserObject>
        <mxCell id="qWmak95r7CCmazVdKMWD-152" parent="qWmak95r7CCmazVdKMWD-151" style="text;html=1;strokeColor=none;fillColor=none;align=center;verticalAlign=middle;fontSize=16;movable=0;resizable=0;rotatable=0;points=[];fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="«interface»" vertex="1">
          <mxGeometry height="24" width="722" y="12" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-153" parent="qWmak95r7CCmazVdKMWD-151" style="line;strokeWidth=1;fillColor=none;spacingLeft=3;spacingRight=3;rotatable=0;points=[];strokeColor=inherit;" vertex="1">
          <mxGeometry height="24" width="722" y="84" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-154" parent="qWmak95r7CCmazVdKMWD-151" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+createPairingCode() Promise&lt;PairingCodeDTO&gt;" vertex="1">
          <mxGeometry height="24" width="722" y="108" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-155" parent="qWmak95r7CCmazVdKMWD-151" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+listTenantDevices() Promise&lt;Device[]&gt;" vertex="1">
          <mxGeometry height="24" width="722" y="132" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-156" parent="qWmak95r7CCmazVdKMWD-151" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="+createEmbedToken(deviceIds: string[], ttlSeconds: number) Promise&lt;EmbedTokenDTO&gt;" vertex="1">
          <mxGeometry height="24" width="722" y="156" as="geometry" />
        </mxCell>
        <UserObject label="&lt;b&gt;UserStorageAdapter&lt;/b&gt;" mermaidId="n:UserStorageAdapter" mermaidBaseStyle="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=6;marginBottom=6;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="&lt;b&gt;UserStorageAdapter&lt;/b&gt;" id="qWmak95r7CCmazVdKMWD-157">
          <mxCell parent="qt-pMNHjRBGGLzZW90tv-0" style="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=6;marginBottom=6;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" vertex="1">
            <mxGeometry height="84" width="167" x="633" y="692" as="geometry" />
          </mxCell>
        </UserObject>
        <mxCell id="qWmak95r7CCmazVdKMWD-158" parent="qWmak95r7CCmazVdKMWD-157" style="line;strokeWidth=1;fillColor=none;spacingLeft=3;spacingRight=3;rotatable=0;points=[];strokeColor=inherit;" vertex="1">
          <mxGeometry height="24" width="167" y="54" as="geometry" />
        </mxCell>
        <UserObject label="&lt;b&gt;PetStorageAdapter&lt;/b&gt;" mermaidId="n:PetStorageAdapter" mermaidBaseStyle="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=6;marginBottom=6;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="&lt;b&gt;PetStorageAdapter&lt;/b&gt;" id="qWmak95r7CCmazVdKMWD-159">
          <mxCell parent="qt-pMNHjRBGGLzZW90tv-0" style="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=6;marginBottom=6;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" vertex="1">
            <mxGeometry height="84" width="158" x="5917" y="692" as="geometry" />
          </mxCell>
        </UserObject>
        <mxCell id="qWmak95r7CCmazVdKMWD-160" parent="qWmak95r7CCmazVdKMWD-159" style="line;strokeWidth=1;fillColor=none;spacingLeft=3;spacingRight=3;rotatable=0;points=[];strokeColor=inherit;" vertex="1">
          <mxGeometry height="24" width="158" y="54" as="geometry" />
        </mxCell>
        <UserObject label="&lt;b&gt;PetShareStorageAdapter&lt;/b&gt;" mermaidId="n:PetShareStorageAdapter" mermaidBaseStyle="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=6;marginBottom=6;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="&lt;b&gt;PetShareStorageAdapter&lt;/b&gt;" id="qWmak95r7CCmazVdKMWD-161">
          <mxCell parent="qt-pMNHjRBGGLzZW90tv-0" style="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=6;marginBottom=6;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" vertex="1">
            <mxGeometry height="84" width="198" x="6710" y="692" as="geometry" />
          </mxCell>
        </UserObject>
        <mxCell id="qWmak95r7CCmazVdKMWD-162" parent="qWmak95r7CCmazVdKMWD-161" style="line;strokeWidth=1;fillColor=none;spacingLeft=3;spacingRight=3;rotatable=0;points=[];strokeColor=inherit;" vertex="1">
          <mxGeometry height="24" width="198" y="54" as="geometry" />
        </mxCell>
        <UserObject label="&lt;b&gt;OvenbirdSdkAdapter&lt;/b&gt;" mermaidId="n:OvenbirdSdkAdapter" mermaidBaseStyle="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" mermaidBaseValue="&lt;b&gt;OvenbirdSdkAdapter&lt;/b&gt;" id="qWmak95r7CCmazVdKMWD-163">
          <mxCell parent="qt-pMNHjRBGGLzZW90tv-0" style="swimlane;html=1;fontStyle=1;fontSize=16;align=center;verticalAlign=middle;horizontal=1;childLayout=stackLayout;startSize=48;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginTop=12;marginBottom=12;stackSpacing=0;swimlaneFillColor=light-dark(#ECECFF,#1f2020);whiteSpace=wrap;fillColor=light-dark(#ECECFF,#1f2020);strokeColor=light-dark(#9370DB,#cccccc);fontColor=light-dark(#333333,#cccccc);fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;" vertex="1">
            <mxGeometry height="120" width="320" x="7171" y="674" as="geometry" />
          </mxCell>
        </UserObject>
        <mxCell id="qWmak95r7CCmazVdKMWD-164" parent="qWmak95r7CCmazVdKMWD-163" style="text;fontSize=16;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;spacingRight=12;spacingBottom=2;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontFamily=Trebuchet MS,Verdana,Arial,sans-serif;fontColor=light-dark(#333333,#cccccc);" value="-OvenbirdClient ovenbirdClient" vertex="1">
          <mxGeometry height="24" width="320" y="60" as="geometry" />
        </mxCell>
        <mxCell id="qWmak95r7CCmazVdKMWD-165" parent="qWmak95r7CCmazVdKMWD-163" style="line;strokeWidth=1;fillColor=none;spacingLeft=3;spacingRight=3;rotatable=0;points=[];strokeColor=inherit;" vertex="1">
          <mxGeometry height="24" width="320" y="84" as="geometry" />
        </mxCell>
        <UserObject label="" mermaidId="e:CorrelationLoggerMiddleware-&gt;AuthController#0" mermaidBaseStyle="curved=1;dashed=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0;exitY=0.77;entryX=0;entryY=0.08;" mermaidBaseValue="" id="qWmak95r7CCmazVdKMWD-166">
          <mxCell edge="1" parent="qt-pMNHjRBGGLzZW90tv-0" source="qWmak95r7CCmazVdKMWD-2" style="curved=1;dashed=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0;exitY=0.77;entryX=0;entryY=0.08;fixDash=1;" target="qWmak95r7CCmazVdKMWD-16">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="1829" y="203" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:CorrelationLoggerMiddleware-&gt;PetController#0" mermaidBaseStyle="curved=1;dashed=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0.67;exitY=1;entryX=0;entryY=0.14;" mermaidBaseValue="" id="qWmak95r7CCmazVdKMWD-167">
          <mxCell edge="1" parent="qt-pMNHjRBGGLzZW90tv-0" source="qWmak95r7CCmazVdKMWD-2" style="curved=1;dashed=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0.67;exitY=1;entryX=0;entryY=0.14;fixDash=1;" target="qWmak95r7CCmazVdKMWD-21">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="2955" y="203" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:CorrelationLoggerMiddleware-&gt;DeviceController#0" mermaidBaseStyle="curved=1;dashed=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=1;exitY=0.61;entryX=0;entryY=0.17;" mermaidBaseValue="" id="qWmak95r7CCmazVdKMWD-168">
          <mxCell edge="1" parent="qt-pMNHjRBGGLzZW90tv-0" source="qWmak95r7CCmazVdKMWD-2" style="curved=1;dashed=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=1;exitY=0.61;entryX=0;entryY=0.17;fixDash=1;" target="qWmak95r7CCmazVdKMWD-32">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="5085" y="203" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:PetRoleGuard-&gt;PetShareService#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0;exitY=0.6;entryX=0.16;entryY=0;" mermaidBaseValue="" id="qWmak95r7CCmazVdKMWD-169">
          <mxCell edge="1" parent="qt-pMNHjRBGGLzZW90tv-0" source="qWmak95r7CCmazVdKMWD-5" style="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0;exitY=0.6;entryX=0.16;entryY=0;" target="qWmak95r7CCmazVdKMWD-54">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="1656" y="203" />
                <mxPoint x="1656" y="384" />
                <mxPoint x="1656" y="565" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:PetRoleGuard-&gt;PetController#0" mermaidBaseStyle="curved=1;dashed=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0;exitY=0.91;entryX=0;entryY=0.13;" mermaidBaseValue="" id="qWmak95r7CCmazVdKMWD-170">
          <mxCell edge="1" parent="qt-pMNHjRBGGLzZW90tv-0" source="qWmak95r7CCmazVdKMWD-5" style="curved=1;dashed=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0;exitY=0.91;entryX=0;entryY=0.13;fixDash=1;" target="qWmak95r7CCmazVdKMWD-21">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="2975" y="203" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:PetRoleGuard-&gt;DeviceController#0" mermaidBaseStyle="curved=1;dashed=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=1;exitY=0.57;entryX=0.51;entryY=0;" mermaidBaseValue="" id="qWmak95r7CCmazVdKMWD-171">
          <mxCell edge="1" parent="qt-pMNHjRBGGLzZW90tv-0" source="qWmak95r7CCmazVdKMWD-5" style="curved=1;dashed=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=1;exitY=0.57;entryX=0.51;entryY=0;fixDash=1;" target="qWmak95r7CCmazVdKMWD-32">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="5801" y="203" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:SdkErrorInterceptor-&gt;AuthController#0" mermaidBaseStyle="curved=1;dashed=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0;exitY=0.73;entryX=0.78;entryY=0;" mermaidBaseValue="" id="qWmak95r7CCmazVdKMWD-172">
          <mxCell edge="1" parent="qt-pMNHjRBGGLzZW90tv-0" source="qWmak95r7CCmazVdKMWD-10" style="curved=1;dashed=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0;exitY=0.73;entryX=0.78;entryY=0;fixDash=1;" target="qWmak95r7CCmazVdKMWD-16">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="2935" y="203" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:SdkErrorInterceptor-&gt;PetController#0" mermaidBaseStyle="curved=1;dashed=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0.94;exitY=1;entryX=1;entryY=0.29;" mermaidBaseValue="" id="qWmak95r7CCmazVdKMWD-173">
          <mxCell edge="1" parent="qt-pMNHjRBGGLzZW90tv-0" source="qWmak95r7CCmazVdKMWD-10" style="curved=1;dashed=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0.94;exitY=1;entryX=1;entryY=0.29;fixDash=1;" target="qWmak95r7CCmazVdKMWD-21">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="4707" y="203" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:SdkErrorInterceptor-&gt;DeviceController#0" mermaidBaseStyle="curved=1;dashed=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=1;exitY=0.68;entryX=0.53;entryY=0;" mermaidBaseValue="" id="qWmak95r7CCmazVdKMWD-174">
          <mxCell edge="1" parent="qt-pMNHjRBGGLzZW90tv-0" source="qWmak95r7CCmazVdKMWD-10" style="curved=1;dashed=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=1;exitY=0.68;entryX=0.53;entryY=0;fixDash=1;" target="qWmak95r7CCmazVdKMWD-32">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="5821" y="203" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:ResponseAuditInterceptor-&gt;PetController#0" mermaidBaseStyle="curved=1;dashed=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0;exitY=0.93;entryX=1;entryY=0.34;" mermaidBaseValue="" id="qWmak95r7CCmazVdKMWD-175">
          <mxCell edge="1" parent="qt-pMNHjRBGGLzZW90tv-0" source="qWmak95r7CCmazVdKMWD-13" style="curved=1;dashed=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0;exitY=0.93;entryX=1;entryY=0.34;fixDash=1;" target="qWmak95r7CCmazVdKMWD-21">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="5065" y="203" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:AuthController-&gt;AuthService#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0;exitY=0.64;entryX=0.5;entryY=0;" mermaidBaseValue="" id="qWmak95r7CCmazVdKMWD-176">
          <mxCell edge="1" parent="qt-pMNHjRBGGLzZW90tv-0" source="qWmak95r7CCmazVdKMWD-16" style="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0;exitY=0.64;entryX=0.5;entryY=0;" target="qWmak95r7CCmazVdKMWD-40">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="296" y="565" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:PetController-&gt;PetService#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0;exitY=0.6;entryX=0.5;entryY=0;" mermaidBaseValue="" id="qWmak95r7CCmazVdKMWD-177">
          <mxCell edge="1" parent="qt-pMNHjRBGGLzZW90tv-0" source="qWmak95r7CCmazVdKMWD-21" style="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0;exitY=0.6;entryX=0.5;entryY=0;" target="qWmak95r7CCmazVdKMWD-45">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="1246" y="565" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:PetController-&gt;PetShareService#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0;exitY=0.67;entryX=0.71;entryY=0;" mermaidBaseValue="" id="qWmak95r7CCmazVdKMWD-178">
          <mxCell edge="1" parent="qt-pMNHjRBGGLzZW90tv-0" source="qWmak95r7CCmazVdKMWD-21" style="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0;exitY=0.67;entryX=0.71;entryY=0;" target="qWmak95r7CCmazVdKMWD-54">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="2288" y="565" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:DeviceController-&gt;DeviceService#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=1;exitY=0.88;entryX=0.5;entryY=0;" mermaidBaseValue="" id="qWmak95r7CCmazVdKMWD-179">
          <mxCell edge="1" parent="qt-pMNHjRBGGLzZW90tv-0" source="qWmak95r7CCmazVdKMWD-32" style="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=1;exitY=0.88;entryX=0.5;entryY=0;" target="qWmak95r7CCmazVdKMWD-61">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="6393" y="565" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:AuthService-&gt;IUserRepository#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=0.23;entryY=0;" mermaidBaseValue="" id="qWmak95r7CCmazVdKMWD-180">
          <mxCell edge="1" parent="qt-pMNHjRBGGLzZW90tv-0" source="qWmak95r7CCmazVdKMWD-40" style="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=0.23;entryY=0;" target="qWmak95r7CCmazVdKMWD-131">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="296" y="903" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:PetService-&gt;IPetRepository#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0.24;exitY=1;entryX=0;entryY=0.36;" mermaidBaseValue="" id="qWmak95r7CCmazVdKMWD-181">
          <mxCell edge="1" parent="qt-pMNHjRBGGLzZW90tv-0" source="qWmak95r7CCmazVdKMWD-45" style="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0.24;exitY=1;entryX=0;entryY=0.36;" target="qWmak95r7CCmazVdKMWD-136">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="987" y="903" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:PetService-&gt;IPetShareRepository#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=1;exitY=0.55;entryX=0.04;entryY=0;" mermaidBaseValue="" id="qWmak95r7CCmazVdKMWD-182">
          <mxCell edge="1" parent="qt-pMNHjRBGGLzZW90tv-0" source="qWmak95r7CCmazVdKMWD-45" style="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=1;exitY=0.55;entryX=0.04;entryY=0;" target="qWmak95r7CCmazVdKMWD-144">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="6184" y="903" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:PetShareService-&gt;IPetShareRepository#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=1;exitY=0.57;entryX=0.07;entryY=0;" mermaidBaseValue="" id="qWmak95r7CCmazVdKMWD-183">
          <mxCell edge="1" parent="qt-pMNHjRBGGLzZW90tv-0" source="qWmak95r7CCmazVdKMWD-54" style="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=1;exitY=0.57;entryX=0.07;entryY=0;" target="qWmak95r7CCmazVdKMWD-144">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="6204" y="903" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:PetShareService-&gt;IPetRepository#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0.15;exitY=1;entryX=0;entryY=0.04;" mermaidBaseValue="" id="qWmak95r7CCmazVdKMWD-184">
          <mxCell edge="1" parent="qt-pMNHjRBGGLzZW90tv-0" source="qWmak95r7CCmazVdKMWD-54" style="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0.15;exitY=1;entryX=0;entryY=0.04;" target="qWmak95r7CCmazVdKMWD-136">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="1646" y="903" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:DeviceService-&gt;IPetRepository#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0;exitY=0.56;entryX=1;entryY=0.42;" mermaidBaseValue="" id="qWmak95r7CCmazVdKMWD-185">
          <mxCell edge="1" parent="qt-pMNHjRBGGLzZW90tv-0" source="qWmak95r7CCmazVdKMWD-61" style="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0;exitY=0.56;entryX=1;entryY=0.42;" target="qWmak95r7CCmazVdKMWD-136">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="3580" y="903" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:DeviceService-&gt;IPetShareRepository#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=0.28;entryY=0;" mermaidBaseValue="" id="qWmak95r7CCmazVdKMWD-186">
          <mxCell edge="1" parent="qt-pMNHjRBGGLzZW90tv-0" source="qWmak95r7CCmazVdKMWD-61" style="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=0.28;entryY=0;" target="qWmak95r7CCmazVdKMWD-144">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="6393" y="903" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:DeviceService-&gt;IOvenbirdGateway#0" mermaidBaseStyle="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=1;exitY=0.77;entryX=0.17;entryY=0;" mermaidBaseValue="" id="qWmak95r7CCmazVdKMWD-187">
          <mxCell edge="1" parent="qt-pMNHjRBGGLzZW90tv-0" source="qWmak95r7CCmazVdKMWD-61" style="curved=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=1;exitY=0.77;entryX=0.17;entryY=0;" target="qWmak95r7CCmazVdKMWD-151">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="6964" y="903" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:UserStorageAdapter-&gt;IUserRepository#0" mermaidBaseStyle="curved=1;dashed=1;startArrow=none;endArrow=mermaidExtension;endSize=17;endFill=0;strokeColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=0.77;entryY=0;" mermaidBaseValue="" id="qWmak95r7CCmazVdKMWD-188">
          <mxCell edge="1" parent="qt-pMNHjRBGGLzZW90tv-0" source="qWmak95r7CCmazVdKMWD-157" style="curved=1;dashed=1;startArrow=none;endArrow=mermaidExtension;endSize=17;endFill=0;strokeColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=0.77;entryY=0;fixDash=1;" target="qWmak95r7CCmazVdKMWD-131">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="716" y="903" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:PetStorageAdapter-&gt;IPetRepository#0" mermaidBaseStyle="curved=1;dashed=1;startArrow=none;endArrow=mermaidExtension;endSize=17;endFill=0;strokeColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=1;entryY=0.47;" mermaidBaseValue="" id="qWmak95r7CCmazVdKMWD-189">
          <mxCell edge="1" parent="qt-pMNHjRBGGLzZW90tv-0" source="qWmak95r7CCmazVdKMWD-159" style="curved=1;dashed=1;startArrow=none;endArrow=mermaidExtension;endSize=17;endFill=0;strokeColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=1;entryY=0.47;fixDash=1;" target="qWmak95r7CCmazVdKMWD-136">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="5996" y="903" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:PetShareStorageAdapter-&gt;IPetShareRepository#0" mermaidBaseStyle="curved=1;dashed=1;startArrow=none;endArrow=mermaidExtension;endSize=17;endFill=0;strokeColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=0.76;entryY=0;" mermaidBaseValue="" id="qWmak95r7CCmazVdKMWD-190">
          <mxCell edge="1" parent="qt-pMNHjRBGGLzZW90tv-0" source="qWmak95r7CCmazVdKMWD-161" style="curved=1;dashed=1;startArrow=none;endArrow=mermaidExtension;endSize=17;endFill=0;strokeColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=0.76;entryY=0;fixDash=1;" target="qWmak95r7CCmazVdKMWD-144">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="6809" y="903" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:OvenbirdSdkAdapter-&gt;IOvenbirdGateway#0" mermaidBaseStyle="curved=1;dashed=1;startArrow=none;endArrow=mermaidExtension;endSize=17;endFill=0;strokeColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=0.51;entryY=0;" mermaidBaseValue="" id="qWmak95r7CCmazVdKMWD-191">
          <mxCell edge="1" parent="qt-pMNHjRBGGLzZW90tv-0" source="qWmak95r7CCmazVdKMWD-163" style="curved=1;dashed=1;startArrow=none;endArrow=mermaidExtension;endSize=17;endFill=0;strokeColor=light-dark(#333333,#cccccc);exitX=0.5;exitY=1;entryX=0.51;entryY=0;fixDash=1;" target="qWmak95r7CCmazVdKMWD-151">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="7331" y="903" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:AuthController-&gt;RegisterDTO#0" mermaidBaseStyle="curved=1;dashed=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0.47;exitY=1;entryX=0.5;entryY=0;" mermaidBaseValue="" id="qWmak95r7CCmazVdKMWD-192">
          <mxCell edge="1" parent="qt-pMNHjRBGGLzZW90tv-0" source="qWmak95r7CCmazVdKMWD-16" style="curved=1;dashed=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0.47;exitY=1;entryX=0.5;entryY=0;fixDash=1;" target="qWmak95r7CCmazVdKMWD-71">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="2551" y="565" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:AuthController-&gt;UserResponseDTO#0" mermaidBaseStyle="curved=1;dashed=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0.67;exitY=1;entryX=0.5;entryY=0;" mermaidBaseValue="" id="qWmak95r7CCmazVdKMWD-193">
          <mxCell edge="1" parent="qt-pMNHjRBGGLzZW90tv-0" source="qWmak95r7CCmazVdKMWD-16" style="curved=1;dashed=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0.67;exitY=1;entryX=0.5;entryY=0;fixDash=1;" target="qWmak95r7CCmazVdKMWD-75">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="2801" y="565" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:PetController-&gt;PaginationDTO#0" mermaidBaseStyle="curved=1;dashed=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0;exitY=0.91;entryX=0.5;entryY=0;" mermaidBaseValue="" id="qWmak95r7CCmazVdKMWD-194">
          <mxCell edge="1" parent="qt-pMNHjRBGGLzZW90tv-0" source="qWmak95r7CCmazVdKMWD-21" style="curved=1;dashed=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0;exitY=0.91;entryX=0.5;entryY=0;fixDash=1;" target="qWmak95r7CCmazVdKMWD-78">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="3045" y="565" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:PetController-&gt;CreatePetDTO#0" mermaidBaseStyle="curved=1;dashed=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0.14;exitY=1;entryX=0.5;entryY=0;" mermaidBaseValue="" id="qWmak95r7CCmazVdKMWD-195">
          <mxCell edge="1" parent="qt-pMNHjRBGGLzZW90tv-0" source="qWmak95r7CCmazVdKMWD-21" style="curved=1;dashed=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0.14;exitY=1;entryX=0.5;entryY=0;fixDash=1;" target="qWmak95r7CCmazVdKMWD-82">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="3274" y="565" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:PetController-&gt;UpdatePetDTO#0" mermaidBaseStyle="curved=1;dashed=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0.48;exitY=1;entryX=0.5;entryY=0;" mermaidBaseValue="" id="qWmak95r7CCmazVdKMWD-196">
          <mxCell edge="1" parent="qt-pMNHjRBGGLzZW90tv-0" source="qWmak95r7CCmazVdKMWD-21" style="curved=1;dashed=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0.48;exitY=1;entryX=0.5;entryY=0;fixDash=1;" target="qWmak95r7CCmazVdKMWD-87">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="3587" y="565" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:PetController-&gt;SharePetDTO#0" mermaidBaseStyle="curved=1;dashed=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=1;exitY=0.77;entryX=0.5;entryY=0;" mermaidBaseValue="" id="qWmak95r7CCmazVdKMWD-197">
          <mxCell edge="1" parent="qt-pMNHjRBGGLzZW90tv-0" source="qWmak95r7CCmazVdKMWD-21" style="curved=1;dashed=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=1;exitY=0.77;entryX=0.5;entryY=0;fixDash=1;" target="qWmak95r7CCmazVdKMWD-106">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="4463" y="565" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:PetController-&gt;PetResponseDTO#0" mermaidBaseStyle="curved=1;dashed=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0.77;exitY=1;entryX=0.5;entryY=0;" mermaidBaseValue="" id="qWmak95r7CCmazVdKMWD-198">
          <mxCell edge="1" parent="qt-pMNHjRBGGLzZW90tv-0" source="qWmak95r7CCmazVdKMWD-21" style="curved=1;dashed=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0.77;exitY=1;entryX=0.5;entryY=0;fixDash=1;" target="qWmak95r7CCmazVdKMWD-92">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="3854" y="565" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:PetController-&gt;PaginatedPetsDTO#0" mermaidBaseStyle="curved=1;dashed=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=1;exitY=0.91;entryX=0.5;entryY=0;" mermaidBaseValue="" id="qWmak95r7CCmazVdKMWD-199">
          <mxCell edge="1" parent="qt-pMNHjRBGGLzZW90tv-0" source="qWmak95r7CCmazVdKMWD-21" style="curved=1;dashed=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=1;exitY=0.91;entryX=0.5;entryY=0;fixDash=1;" target="qWmak95r7CCmazVdKMWD-100">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="4162" y="565" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:PetController-&gt;PetShareResponseDTO#0" mermaidBaseStyle="curved=1;dashed=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=1;exitY=0.7;entryX=0.5;entryY=0;" mermaidBaseValue="" id="qWmak95r7CCmazVdKMWD-200">
          <mxCell edge="1" parent="qt-pMNHjRBGGLzZW90tv-0" source="qWmak95r7CCmazVdKMWD-21" style="curved=1;dashed=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=1;exitY=0.7;entryX=0.5;entryY=0;fixDash=1;" target="qWmak95r7CCmazVdKMWD-111">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="4768" y="565" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:DeviceController-&gt;LinkDeviceDTO#0" mermaidBaseStyle="curved=1;dashed=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0;exitY=0.81;entryX=0.5;entryY=0;" mermaidBaseValue="" id="qWmak95r7CCmazVdKMWD-201">
          <mxCell edge="1" parent="qt-pMNHjRBGGLzZW90tv-0" source="qWmak95r7CCmazVdKMWD-32" style="curved=1;dashed=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0;exitY=0.81;entryX=0.5;entryY=0;fixDash=1;" target="qWmak95r7CCmazVdKMWD-117">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="5049" y="565" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:DeviceController-&gt;PairingCodeDTO#0" mermaidBaseStyle="curved=1;dashed=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0;exitY=0.96;entryX=0.5;entryY=0;" mermaidBaseValue="" id="qWmak95r7CCmazVdKMWD-202">
          <mxCell edge="1" parent="qt-pMNHjRBGGLzZW90tv-0" source="qWmak95r7CCmazVdKMWD-32" style="curved=1;dashed=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0;exitY=0.96;entryX=0.5;entryY=0;fixDash=1;" target="qWmak95r7CCmazVdKMWD-120">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="5292" y="565" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:DeviceController-&gt;DeviceListDTO#0" mermaidBaseStyle="curved=1;dashed=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0.22;exitY=1;entryX=0.5;entryY=0;" mermaidBaseValue="" id="qWmak95r7CCmazVdKMWD-203">
          <mxCell edge="1" parent="qt-pMNHjRBGGLzZW90tv-0" source="qWmak95r7CCmazVdKMWD-32" style="curved=1;dashed=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0.22;exitY=1;entryX=0.5;entryY=0;fixDash=1;" target="qWmak95r7CCmazVdKMWD-124">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="5529" y="565" />
              </Array>
            </mxGeometry>
          </mxCell>
        </UserObject>
        <UserObject label="" mermaidId="e:DeviceController-&gt;EmbedTokenDTO#0" mermaidBaseStyle="curved=1;dashed=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0.48;exitY=1;entryX=0.5;entryY=0;" mermaidBaseValue="" id="qWmak95r7CCmazVdKMWD-204">
          <mxCell edge="1" parent="qt-pMNHjRBGGLzZW90tv-0" source="qWmak95r7CCmazVdKMWD-32" style="curved=1;dashed=1;startArrow=none;endArrow=classic;endSize=9;strokeColor=light-dark(#333333,#cccccc);exitX=0.48;exitY=1;entryX=0.5;entryY=0;fixDash=1;" target="qWmak95r7CCmazVdKMWD-127">
            <mxGeometry relative="1" as="geometry">
              <Array as="points">
                <mxPoint x="5768" y="565" />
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